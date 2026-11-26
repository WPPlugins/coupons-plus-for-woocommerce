<?php

namespace CouponsPlus\App\Coupon\Tree\Factories;

use CouponsPlus\App\Conditions\Abilities\TestableComposite;
use CouponsPlus\App\Coupon\Tree\Abilities\TestableGroupData;

class CachedTestableGroupFactoryFromData implements TestableGroupFactoryFromDataInterface
{
    private array $cache = [];
    private TestableGroupFactoryFromDataInterface $decoratedFactory;

    public function __construct(TestableGroupFactoryFromDataInterface $decoratedFactory)
    {
        $this->decoratedFactory = $decoratedFactory;
    }

    public function create($testableGroupData): TestableComposite
    {
        $cacheKey = spl_object_id($testableGroupData);

        if (isset($this->cache[$cacheKey]) && $this->cache[$cacheKey]['ref']->get() === $testableGroupData) {
            return $this->cache[$cacheKey]['result'];
        }

        $result = $this->decoratedFactory->create($testableGroupData);

        $this->cache[$cacheKey] = [
            'ref'    => \WeakReference::create($testableGroupData),
            'result' => $result,
        ];

        return $result;
    }
}
