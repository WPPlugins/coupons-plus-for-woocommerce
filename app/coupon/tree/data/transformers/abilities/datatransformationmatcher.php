<?php

namespace CouponsPlus\App\Coupon\Tree\Data\Transformers\Abilities;

/**
 * @template TInput
 */
interface DataTransformationMatcher
{
    /**
     * @param TInput $data
     * @return bool
     */
    public function canTransform($data): bool;
}