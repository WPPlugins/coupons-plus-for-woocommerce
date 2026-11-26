<?php

namespace CouponsPlus\App\Offers\BuiltIn;

use CouponsPlus\App\Conditions\CartItem;
use CouponsPlus\App\Conditions\ItemsSet;
use CouponsPlus\App\Coupon\Tree\Offers\CartItemToDiscount;
use CouponsPlus\App\Offers\CouponItemDiscountAmount;
use CouponsPlus\App\Offers\Offer;
use CouponsPlus\Original\Collections\Collection;
use CouponsPlus\Original\Collections\Mapper\Types;
use CouponsPlus\Original\Environment\Env;
use CouponsPlus\App\Coupon\Tree\Finders\Sets\OfferItems;
use CouponsPlus\App\Coupon\Tree\Abilities\OffersItemsSetResolvable;

#[\AllowDynamicProperties]
Class BundlePrice extends Offer implements OffersItemsSetResolvable
{
    const TYPE = 'BundlePrice';
    const ITEMS_SET_REQUIRED_ORDER = 'cheapest_first';

    public static function getName() : string
    {
        return __('Bundle / Combo Price', 'coupons-plus-for-woocommerce');
    }

    public static function getDescription() : string
    {
        return __('Set a single price for all the filtered items. Can be used for bundle offers like 1 of product a + 2 of category b for $59, or for multi-buy offers like buy 2 for $99', 'coupons-plus-for-woocommerce');
    }

    public static function getOptions() : Collection
    {
        return new Collection([
            'amount' => Types::FLOAT()->meta([
                'notes' => [
                    __('The price of the items will not be changed, a cart discount will be applied instead.', 'coupons-plus-for-woocommerce'),
                    __('For example, if the filtered items cost $100 total and the Bundle Price is set to $80, a discount of $20 will be applied to the cart.', 'coupons-plus-for-woocommerce'),
                ]
            ])
        ]);
    }

    public function __construct($options)
    {
        parent::__construct($options);

        $this->uniqueKey = uniqid(wp_rand(), true);
    }



    public function resolveItemsToUse(ItemsSet $filteredItems): OfferItems
    {
        // pass-through, literally the only thing needed for this to support recursion
        return new OfferItems($filteredItems);
    }

    protected function getDiscounts(ItemsSet $itemsSet): Collection
    {
        $this->amountToDiscount = max(0, $itemsSet->getTotalCost() - $this->options->amount);
        $this->uniqueKey = uniqid(wp_rand(), true);

        $discounts = new Collection([]);
        foreach ($itemsSet->getItems()->asArray() as $cartItem) {
            (object) $discount = $this->findMaximumDiscount($cartItem);

            if ($discount->get('totalDiscount')) {
                //(object) $itemDiscountAmount = new CouponItemDiscountAmount($this->coupon);
                [$amount, $qty] = $discount->getValues()->asArray();

                $itemToDiscount = new CartItemToDiscount($this->coupon, $this->getOriginType(), $this->uniqueKey, $cartItem->getState('key'), $amount);
                $itemToDiscount->calculatedQty = $qty;

                $discounts->push($itemToDiscount);
                //$itemDiscountAmount->setUniqueKey($this->uniqueKey);
                //$itemDiscountAmount->addCartItemKey($cartItem->getState('key'));
                //$itemDiscountAmount->addAmount(...$discount->getValues()->asArray());
            }
        }

        return $discounts;
    }

    protected function findMaximumDiscount(CartItem $cartItem) : Collection
    {
        (float) $individualPrice = $cartItem->getProduct()->get_price();
        (float) $totalDiscount = 0;
        (integer) $quantityAppliedTo = 0;

        for ($item = 1; $item <= $cartItem->getState('quantity'); $item++) {
            if (!$this->amountToDiscount) {
                break;
            } elseif ($this->amountToDiscount > $individualPrice) {
                $totalDiscount += $individualPrice;
                $this->amountToDiscount -= $individualPrice;
            } else {
                $totalDiscount += $this->amountToDiscount;
                $this->amountToDiscount -= $this->amountToDiscount;
            }

            $quantityAppliedTo++;
        }

        return new Collection([
            'totalDiscount' => $totalDiscount,
            'quantityAppliedTo' => $quantityAppliedTo,
        ]);
    }

    public static function getIconUrl() : string
    {
        return Env::directoryURI().'/storage/icons/offers/BundlePrice.svg';
    }
}