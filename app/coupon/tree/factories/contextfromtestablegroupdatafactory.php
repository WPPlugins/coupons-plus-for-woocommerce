<?php

namespace CouponsPlus\App\Coupon\Tree\Factories;

use CouponsPlus\App\Conditions\Filter;
use CouponsPlus\App\Conditions\SubsetFilter;
use CouponsPlus\App\Coupon\Tree\TestableGroup;
use CouponsPlus\App\Conditions\IntersectionFilter;
use CouponsPlus\App\Conditions\CompositeANDCondition;
use CouponsPlus\App\Conditions\CompositeFilter;
use CouponsPlus\App\Coupon\Abilities\DashboardCard;
use CouponsPlus\App\Coupon\Context;
use CouponsPlus\App\Coupon\Tree\Abilities\TestableData;
use CouponsPlus\App\Coupon\Tree\SequentialTestableGroup;
use CouponsPlus\App\Coupon\Tree\IntersectionTestableGroup;
use CouponsPlus\App\Conditions\Abilities\TestableComposite;
use CouponsPlus\App\Coupon\Tree\Abilities\TestableGroupData;
use CouponsPlus\App\Offers\OffersSet;
use CouponsPlus\Original\Collections\Collection;
use CouponsPlus\App\Coupon\Tree\IgnorableCardsTestableGroup;
use CouponsPlus\App\Conditions\BuiltIn\Filters\NumberOfItems;
use CouponsPlus\App\Coupon\Tree\BranchSubsetSumTestableGroup;

class ContextFromTestableGroupDataFactory
{
    private $ConditionFilterOrOfferFromDataFactory;

    public function __construct(ConditionFilterOrOfferFromDataFactory $ConditionFilterOrOfferFromDataFactory)
    {
        $this->ConditionFilterOrOfferFromDataFactory = $ConditionFilterOrOfferFromDataFactory;
    } 

    public function create(TestableGroupData $testableGroupData) : TestableComposite
    {
        (bool) $childrenAreConditions = $this->testablesAreConditionComponents($testableGroupData->getChildren());
        (object) $TestableComposite = $childrenAreConditions? CompositeANDCondition::class : CompositeFilter::class;

        $testables = $this->ConditionFilterOrOfferFromDataFactory->createFromTestableDataCollection(
            $testableGroupData->getChildren()
        );

        if ($childrenAreConditions) {
            return new CompositeANDCondition(
                $testables->asArray()
            );
        }

        $contextFactory = new ContextFromTestablesFactory;

        return $contextFactory->create($testables);
    }

    protected function testablesAreConditionComponents(Collection $testableDatas) : bool
    {
        // we can't just pick the first one because if the collection is empty we'd have an error
        // and a context may only have conditions or filters so all the children should have the same type
        return (bool) $testableDatas->find(function(TestableData $testableData) : bool {
            return $testableData->getTestableType()->___is('condition');
        });
    }
}