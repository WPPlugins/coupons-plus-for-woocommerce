<?php

namespace CouponsPlus\App\Coupon\Tree\Data\Transformers\Abilities;

interface TransformationStrategy
{
    /**
     * @param \CouponsPlus\Original\Collections\Collection $transformers
     * @param object $data
     * @return object
     */
    public function execute($transformers, $data);
}
