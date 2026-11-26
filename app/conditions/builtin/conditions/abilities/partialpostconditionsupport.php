<?php

namespace CouponsPlus\App\Conditions\BuiltIn\Conditions\Abilities;

use CouponsPlus\App\Conditions\Condition;

interface PartialPostconditionSupport
{
    public function supportsPostcondition(Condition $postcondition) : bool;
}