<?php

namespace CouponsPlus\App\Coupon\Tree\Factories;

use CouponsPlus\App\Coupon\Tree\Abilities\FilterableGroup;
use CouponsPlus\App\Coupon\Tree\ORInclusiveTestableGroup;
use CouponsPlus\App\Coupon\Tree\ANDTestableGroup;
use CouponsPlus\App\Coupon\Tree\ORTestableGroup;
use CouponsPlus\App\Coupon\Tree\Abilities\TestableGroupData;

class FilterableGroupFactory implements FilterableGroupFactoryInterface
{
    /**
     * Should probably be extracted to they own classes. But whatever
     * @param string $type
     * @param $testableGroupData
     */
    public function create(string $type, $testableGroupData) : FilterableGroup
    {
        switch ($type) {
            case 'AND':
                $testableGroup = new ANDTestableGroup;
                break;
            case 'OR':
                $testableGroup = new ORInclusiveTestableGroup;
                break;
            default:
                $testableGroup = new ANDTestableGroup;
                break;
        }

        if (!$testableGroupData->canFilterItems()) {
            $testableGroup->canRecordSource = false;
        }

        return $testableGroup;
    }
}