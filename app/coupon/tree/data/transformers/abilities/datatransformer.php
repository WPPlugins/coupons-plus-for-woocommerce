<?php

namespace CouponsPlus\App\Coupon\Tree\Data\Transformers\Abilities;

use stdClass;

/**
 * @template TInput
 * @template TOutput
 */
interface DataTransformer
{
    /**
     * @param TInput $data
     * @return TOutput
     */
    public function transform($data);
}