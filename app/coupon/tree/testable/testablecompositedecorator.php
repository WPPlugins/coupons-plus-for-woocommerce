<?php

namespace CouponsPlus\App\Coupon\Tree\Testable;

use CouponsPlus\App\Conditions\Abilities\TestableComposite;

abstract class TestableCompositeDecorator implements TestableComposite
{
    protected TestableComposite $testableComposite;

    public function __construct(TestableComposite $testableComposite)
    {
        $this->testableComposite = $testableComposite;
    }
}