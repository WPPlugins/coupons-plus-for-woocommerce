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

class ContextFromTestablesFactory
{
    public function create(Collection $filters) : TestableComposite
    {
        return new TestableGroup(
            new SequentialTestableGroup,
            [
                /**
                 * First the intersection filters (pretty much all filters fall in this category)
                 */
                new TestableGroup(
                    new IgnorableCardsTestableGroup(
                        new IntersectionTestableGroup
                    ),
                    $this->getIntersectionFilters($filters)
                ),
                /**
                 * Then the subset filters (NumberOfItems)
                 */
                new BranchSubsetSumTestableGroup(
                    new TestableGroup(
                        new IgnorableCardsTestableGroup(
                            new SequentialTestableGroup
                        ),
                        $this->getSubsetFilters($filters)
                    )
                )
            ]
        );
    }

    private function getIntersectionFilters(Collection $filters): Collection
    {
        return $filters->filter(function(Filter $testable) {
            return $testable->isIntersected();
        });
    }

    private function getSubsetFilters(Collection $filters): Collection
    {
        $subsets = $filters->filter(function(Filter $testable) {
            return $testable->isSubset();
        });

        return $subsets;
    }
}