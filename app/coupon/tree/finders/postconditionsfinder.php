<?php

namespace CouponsPlus\App\Coupon\Tree\Finders;

use CouponsPlus\App\Conditions\ConditionsRegistrator;
use CouponsPlus\App\Coupon\Tree\Data\DataWithSource;
use CouponsPlus\Original\Collections\Collection;

class PostconditionsFinder
{
    public function has(DataWithSource $dataWithSource): bool
    {
        if (!$dataWithSource->getData()) {
            return false;
        }
        // we have some conditions!
        // here we will find at least one condition marked as postcondition

        // that means the next step is to mark the uh purchase amount as a postcondition.
        // this is not really metadata currently so we will query the php condition at runtime.

        return $this->checkChild($dataWithSource->getData());
    }

    public function checkChildren(array $children): bool {
        foreach ($children as $child) {
            if ($this->checkChild($child)) {
                return true;
            }
        }

        return false;
    }

    public function checkChild(object $child): bool {
        if (isset($child->children) && is_array($child->children)) {
            return $this->checkChildren($child->children);
        }

        // has no children so this must be a condition. to be sure let's test against the options prop.

        if (isset($child->options) && !empty($child->type)) {
            // lets get the registered type and see if they are declared as a postcondition
            $ConditionClass = ConditionsRegistrator::get()->all()->get($child->type);

            if ($ConditionClass && property_exists($ConditionClass, 'isPostcondition')) {
                return $ConditionClass::$isPostcondition;
            }
        }

        return false;
    }
}