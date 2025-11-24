<?php

namespace CouponsPlus\App\Coupon\Tree;

use JsonSerializable;
use CouponsPlus\App\Offers\Offer;
use CouponsPlus\App\Coupon\CardData;
use CouponsPlus\App\Offers\BuiltIn\BuyXGetX;
use CouponsPlus\App\Offers\BuiltIn\BuyXGetY;
use CouponsPlus\App\Offers\BuiltIn\Discount;
use CouponsPlus\App\Offers\OffersRegistrator;
use CouponsPlus\Original\Collections\Collection;
use CouponsPlus\Original\Characters\StringManager;
use CouponsPlus\App\Conditions\FiltersRegistrator;
use CouponsPlus\App\Coupon\Tree\Abilities\NodeData;
use CouponsPlus\App\Conditions\ConditionsRegistrator;
use CouponsPlus\App\Coupon\Tree\Sets\NoSpecialSorting;
use CouponsPlus\App\Coupon\Tree\Sets\Abilities\HasItemsSetSorter;
use CouponsPlusPro\App\Coupon\Tree\Finders\BottomToTopNodeFinder;
use CouponsPlus\App\Coupon\Tree\Sets\Factories\PriceSorterFactory;
use CouponsPlusPro\App\Coupon\Tree\Finders\FirstPassingNodeFinder;
use CouponsPlus\App\Coupon\Tree\Sets\Abilities\ItemsSetSorterInterface;
use CouponsPlusPro\App\Coupon\Tree\Finders\FilterReturningTheMostItemsNodeFinder;
use CouponsPlus\App\Coupon\Tree\Data\Transformers\Abilities\TreeNodeAlgorithmResolver;

class Branch implements Abilities\Branch, JsonSerializable, HasItemsSetSorter
{
    protected ?NodeData $node = null;
    protected ?object $extraData;
    /** @property Collection */
    private $children;
    /** @property StringManager */
    private $type;

    public function __construct(string $type, array $children, object $extraData = null)
    {
        $this->children = new Collection($children);
        $this->type = new StringManager($type);
        $this->extraData = $extraData;

        $this->children->forEvery(function ($child) {
            if (method_exists($child, 'setParent')) {
                $child->setParent($this);
            }
        });
    }

    public function setNode(NodeData $nodeData): void
    {
        $this->node = $nodeData;
    }

    public function getNode(): ?NodeData
    {
        return $this->node;
    }

    public function getChildren(): Collection
    {
        return $this->children;
    }

    public function getType(): StringManager
    {
        if ($this->type->is('tiered')) {
            return new StringManager($this->figureOutAlgorithm());
        }

        return $this->type;
    }

    public function is($type): bool
    {
        return $this->type->is($type);
    }

    #[\ReturnTypeWillChange]
    public function jsonSerialize() : array
    {
        return get_object_vars($this);
    }

    /**
     * This definitely needs to be refactored because:
     * -sorter logic for every branch type
     * -remove the hard-coded dependency (PriceSorterFactory)
     */
    public function getItemsSorter(): ItemsSetSorterInterface
    {
        /**
         * This is a tiered branch so no sorting needed right now
         * Sorting will be set individually on each tier
         */
        if ($this->type->isNot('offers')) {
            return new NoSpecialSorting();
        }

        $hasBogos = $this->children->find(
        /**
         * @param Offer|Abilities\CardData $offer
         * @return bool
         */ function ($offer) : bool {
            return in_array((string) $offer->getType(), [BuyXGetX::TYPE, BuyXGetY::TYPE], true);
        });

        $priceSorterFactory = new PriceSorterFactory;

        if ($hasBogos) {
            return $priceSorterFactory->create(PriceSorterFactory::MOST_EXPENSIVE);
        }

        /** @var Discount|null $discount */
        $discount = $this->children->find(
        /**
         * @param Offer|Abilities\CardData $offer
         * @return bool
         */ function ($offer) : bool {
            return ((string) $offer->getType()) === Discount::TYPE;
        });

        if ($discount) {
            // **DO NOT** REMOVE THIS THINKING YOU COULD SORT THE ITEMS IN THE OFFER BECAUSE:
            // if the testable has a limit (eg: NUmberOfItems equals 2)
            // when getting the subset, we need to have the order here before it gets to the discount offer
            $options = $discount instanceof CardData? $discount->getOptions() :$discount->getLoadedOptions();

            if ($options->scope->is('filtereditems')) {
                return $priceSorterFactory->create(PriceSorterFactory::CHEAPEST);
            }
        }

        $hasThatRequireCheapest = $this->children->find(
        /**
         * @param Offer|Abilities\CardData $offer
         * @return bool
         */ function ($offer) : bool {
            $have = OffersRegistrator::get()->getOffersThatAlwaysRequireCheapestItemsFirst()->map(function (string $Offer) : string {
                return $Offer::TYPE;
            })->have(
                $offer->getType()
            );

            return $have;
        });

        if ($hasThatRequireCheapest) {
            return $priceSorterFactory->create(PriceSorterFactory::CHEAPEST);
        }

        return new NoSpecialSorting();
    }

    private function figureOutAlgorithm() : string
    {
        $tierType = $this->extraData->tierType; // 'numeric', 'fixed', etc.
        $testableType = $this->extraData->baseTestable->testableType; // 'filter' | 'condition'
        $componentType = $this->extraData->baseTestable->type; // 'NumberOfItems', 'InCategories', etc.
        $ComponentRegistrator = $testableType === 'filter' ? FiltersRegistrator::class : ConditionsRegistrator::class;
        $component = $ComponentRegistrator::get()->getByType($componentType);

        if ($resolvedType = $this->tryToResoleCustomAlgorithm($component)) {
            return $resolvedType;
        }

        if ($tierType === 'numeric') {
            if ($testableType === 'filter') {
                return FilterReturningTheMostItemsNodeFinder::TYPE;
            }

            if ($testableType === 'condition') {
                return BottomToTopNodeFinder::TYPE;
            }
        }

        // default
        return FirstPassingNodeFinder::TYPE;
    }

    private function tryToResoleCustomAlgorithm(string $filter) : ?string
    {
        if (is_a($filter, TreeNodeAlgorithmResolver::class, true) && $resolvedType = $filter::resolveTreeNodeAlgorithm($this)) {
            return $resolvedType;
        }

        return null;
    }

    public function getExtraData(): ?object
    {
        return $this->extraData;
    }
}