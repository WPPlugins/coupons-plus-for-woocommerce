<?php

namespace CouponsPlus\App\Conditions\BuiltIn\Conditions;

use CouponsPlus\App\Conditions\BuiltIn\Conditions\Abilities\PartialPostconditionSupport;
use CouponsPlus\App\Conditions\BuiltIn\Conditions\Base\Subtotal;
use CouponsPlus\App\Conditions\CartItem;
use CouponsPlus\App\Conditions\Condition;
use CouponsPlus\App\Coupon\Tree\Offers\Abilities\AmountToDiscount;
use CouponsPlus\App\Offers\AppliedDiscount;
use CouponsPlus\App\Offers\BuiltIn\BuyXGetX;
use CouponsPlus\App\Offers\BuiltIn\BuyXGetY;
use CouponsPlus\App\Offers\CouponItemDiscountAmount;
use CouponsPlus\App\Offers\DiscountState;
use CouponsPlus\App\Offers\Offer;
use CouponsPlus\App\Offers\OffersSet;
use CouponsPlus\App\Quantities\AmountValidator;
use CouponsPlus\Original\Collections\Collection;
use CouponsPlus\Original\Collections\Mapper\Types;
use CouponsPlus\App\Coupon\Tree\Data\Transformers\Abilities\TreeNodeAlgorithmResolver;
use function CouponsPlus\App\Coupon\Tree\TestableHooks\useOffersSetCollection;
use function CouponsPlus\App\Coupon\Tree\TestableHooks\usingCartSimulation;
use function CouponsPlus\App\Coupon\Tree\TestableHooks\usingExtraCartItems;

#[\AllowDynamicProperties]
Class PurchaseAmount extends Subtotal
{
    const TYPE = 'PurchaseAmount';
    static public bool $isPostcondition = true;

    static public function getName() : string
    {
        return __('Purchase Amount', 'coupons-plus-for-woocommerce');
    }

    static public function getDescription(): string
    {
        return __("Restrict the coupon only when the cart reaches a specific amount. It uses the cart subtotal while ignoring discounted BOGO items so free items do not count toward the total.", 'coupons-plus-for-woocommerce');
    }

    static public function getShortDescription() : string
    {
        return 'Restrict to a specific cart subtotal or purchase amount';
    }

    static public function getUseCases(): Collection
    {
        return new Collection([
            __('Apply an offer on a minimum cart subtotal.', 'coupons-plus-for-woocommerce'),
            __('Apply different offers depending on the cart subtotal.', 'coupons-plus-for-woocommerce'),
        ]);
    }

    public static function getOptions() : Collection
    {
        try {
            // since this might be used in the context of the cart, and we're in the admin,
            // let's wrap it in a try-catch to avoid errors in case there are plugins that hook into this option
            // and expect the cart to be available.
            $includeTaxesInPrice = wc_tax_enabled() && (get_option( 'woocommerce_prices_include_tax' ) === 'yes');
        } catch (\Throwable $e) {
            $includeTaxesInPrice = wc_tax_enabled() && (wp_cache_get('woocommerce_prices_include_tax', 'options') === 'yes');
        }

        //$includeTaxesInPrice = wc_tax_enabled() && get_option('woocommerce_prices_include_tax') === 'yes';

        return AmountValidator::getOptions();
    }

    protected function getAmountOptions() : array
    {
        return $this->options->asArray();
    }

    protected function getUnsupportedOffers(): Collection
    {
        return new Collection([
            BuyXGetX::class,
            BuyXGetY::class
        ]);
    }
    protected function getSubtotal() : float
    {
        [$amountNotEligible, $pendingCartItems] = $this->findTotalAmountFromOffersToSubtract();

        (object) $cart = WC()->cart;


        if ($cart->display_prices_including_tax()) {
            $subtotal = $cart->get_subtotal() + $cart->get_subtotal_tax();
        } else {
            $subtotal = $cart->get_subtotal();
        }

        // we need to simulate the cart totals with the pending items added for the look-ahead. The $amountNotEligible already used the pending items we just need to count them here too
        $pendingCartItemsAmount = $pendingCartItems->reduce(
            fn($amount, CartItem $cartItem) => (($amount * 100) + (((float)$cartItem->getProduct()->get_price()) * 100)) / 100
        );

        return ((($subtotal + $pendingCartItemsAmount) * 100) - ($amountNotEligible * 100)) / 100;
    }

    // ok so this is the total amount across all offers that have declared a discount that is not eligible for computation in this condition
    // basically find all the bogo discounts and sum their amounts because the discounted items from bogos do not participate in this condition.
    private function findTotalAmountFromOffersToSubtract(): array
    {
        $pendingCartItems = new Collection([]);
        $offerSetCollection = useOffersSetCollection();

        // the amount to subtract starts off by counting all the bogo discounts from existing coupons!
        $amountToSubtract = DiscountState::getInstance()->getSumOfAppliedDiscountsBy(
            fn(AppliedDiscount $discount) => in_array($discount->offerType, [BuyXGetX::TYPE, BuyXGetY::TYPE,])
        );

        // this is for offers that have not been applied yet and is for the current coupon only im pretty sure.
        /** @var OffersSet $offersSet */
        foreach ($offerSetCollection->getItems()->asArray() as $offersSet) {
            // here find all the non-participating offers and sum their discounts
            // let's save all the pending cart items for this offer for the look-ahead.
            $pendingCartItemsForThisOffer = $offersSet->getOfferData()->getItemsSet()->getPendingItemsToAddToCartJoined();
            /** @var Offer $offer */
            foreach ($offersSet->getItems()->asArray() as $offer) {
                // if this offer is not compat with this cond. then get amount of the items to discount.
                if ($this->getUnsupportedOffers()->find(fn(string $OfferClass) => is_a($offer, $OfferClass, true))) {
                    // here's where we sum the discounts from this unsupported offer
                    // we don't have the computed discounts... so we'll have to compute them ourselves using what?

                    $itemsSet = $offersSet->getOfferData()->getItemsSet();

                    // get y needs this since at first run the cart item in the discounts object is not present. we need to run the simulation so that it returns with it. This may require and architectural change tho so this is just a temp patch i hope and i hope this is not here for years
                    // this might have a problem with combining discounts across same and diff coupons i a not a fan of recomputing the discounts here it may lead to bugs as we have already encountered.
                    if (property_exists($offer, 'rerunOnCompute')) {
                        $offer->rerunOnCompute = true;
                    }
                    // this is a problem though if we have duplicate items
                    $discounts = usingCartSimulation(
                        $pendingCartItemsForThisOffer,
                        fn() => $offer->computeDiscounts($itemsSet, $offersSet->getOfferData()->getOfferItems())
                    );

                    if (property_exists($offer, 'rerunOnCompute')) {
                        $offer->rerunOnCompute = false;
                    }
                    $discountsAmountForThisOffer = $discounts->reduce(
                        fn(float $amount, AmountToDiscount $discount) => (($amount * 100) + ($discount->getAmount() * 100)) / 100,
                        $amountToSubtract
                    );

                    // two decimals though we need to change this to whatever decimals is set in this woo store.
                    $amountToSubtract = (($discountsAmountForThisOffer * 100) + ($amountToSubtract * 100)) / 100;
                }
            }

            $pendingCartItems = $pendingCartItems->concat($pendingCartItemsForThisOffer);
        }


        return [$amountToSubtract, $pendingCartItems];
    }
}
