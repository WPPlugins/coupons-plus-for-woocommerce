<?php

namespace CouponsPlus\app\coupon\attributes\abilities;

interface AttributeMatcherInterface
{
    // tests:
    // matchable attribute is global (the name is pulled from the database)
    // matchable attribute is local (the name is the same as the key)
    public function matches(AttributeValueData $attributeValue) : bool;
}