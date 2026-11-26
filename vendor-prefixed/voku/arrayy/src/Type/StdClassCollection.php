<?php

declare (strict_types=1);
namespace CouponsPlusDependencies\Arrayy\Type;

use CouponsPlusDependencies\Arrayy\Collection\Collection;
/**
 * @template T of \stdClass
 * @extends Collection<array-key,T>
 */
class StdClassCollection extends Collection implements TypeInterface
{
    /**
     * The type (FQCN) associated with this collection.
     *
     * @return string
     *
     * @phpstan-return class-string<\stdClass>
     */
    public function getType()
    {
        return \stdClass::class;
    }
}
