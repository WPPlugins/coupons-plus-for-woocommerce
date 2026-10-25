<?php

namespace CouponsPlus\App\Coupon\Tree;

use CouponsPlus\App\Conditions\BuiltIn\Filters\NumberOfItems;
use CouponsPlus\App\Conditions\Filter;
use CouponsPlus\App\Conditions\ItemsSet;
use CouponsPlus\App\Conditions\Stubs\Filters\MinimumCombinedCostOfItems;
use CouponsPlus\App\Coupon\Tree\Abilities\FilterableGroup;
use CouponsPlus\Original\Collections\Collection;
use CouponsPlus\App\Coupon\Tree\Sets\FromTestableCompositeWithCollectionItemsSetSource;
use function CouponsPlus\App\Coupon\Tree\TestableHooks\excludingTestableTypes;

class ANDTestableGroup implements FilterableGroup
{
    public bool $canRecordSource = true;

    public function filter(Collection $testables, ItemsSet $passedItems): ItemsSet
    {
        $filteredItems = new ItemsSet([]);

        // [IMPORTANT]: the source needs to go on first, before any items are added!
        // move this and the tests will fail! so don't.
        if ($this->canRecordSource) {
            $filteredItems->setSource(
                new FromTestableCompositeWithCollectionItemsSetSource(
                    new TestableGroup(new static)
                )
            );
        }

        if ($testables->haveNone()) {
            return $filteredItems;
        }

        // cheapest path: the vast majority of offers have a single group
        if ($testables->haveExactly(1)) {
            $testableGroup = $testables->first();
            $filteredItemsForThisGroup = $testableGroup->filterSet($passedItems);

            if ($filteredItemsForThisGroup->getItems()->haveNone()) {
                return new ItemsSet([]);
            }

            $filteredItems->addItems($filteredItemsForThisGroup, $testableGroup);
            return $filteredItems;
        }

        $filteredItems = $this->filterWithFlowNetwork($testables, $passedItems, $filteredItems);

        // we need to sort them again because the flow network might have added them in a different, unpredictable order while finding them
        $filteredItems->sortItems();

        return $filteredItems;
    }
    // notice how this has the same interface as the filter() method which means this could be a testablegroup itself maybe we could refactor this andtestablegroup into 3: this one as a composite for two others: defaultandgroup and multiandgroup. i dont know if it adds more complexity than need be so for now it stays like this but...
    private function filterWithFlowNetwork(Collection $testables, ItemsSet $passedItems): ItemsSet {
        // run the flow network
        $cartItems = $passedItems->getItems()->getValues()->asArray();
        // FIX: Ensure clean 0..n-1 contiguous indexing
        $groupArray = $testables->getValues()->asArray();

        $itemCount = count($cartItems);
        $groupCount = count($groupArray);

        if ($itemCount === 0 || $groupCount === 0) {
            return new ItemsSet([]);
        }

        // 1. Gather group specs and item ranks
        $groupSpecs = [];
        $totalMinRequired = 0;

        foreach ($groupArray as $gIndex => $testableGroup) {
            [$matchedSet, $excludedFilters] = excludingTestableTypes(
                [NumberOfItems::TYPE, MinimumCombinedCostOfItems::TYPE],
                fn() => $testableGroup->filterSet($passedItems)
            );

            [$min, $max] = $this->resolveQuantityBoundsByQtyFilter($excludedFilters);

            $matchedTotalQty = 0;
            $itemRankLookup = [];

            $sortedItems = $matchedSet->getSortedItems()->getValues()->asArray();
            foreach ($sortedItems as $rank => $item) {
                $itemRankLookup[spl_object_id($item)] = $rank;
                $matchedTotalQty += (int) $item->getState('quantity');
            }

            if ($matchedTotalQty < $min) {
                return new ItemsSet([]);
            }

            $groupSpecs[$gIndex] = [
                'group'     => $testableGroup,
                'min'       => $min,
                'max'       => $max,
                'itemRanks' => $itemRankLookup,
            ];

            $totalMinRequired += $min;
        }

        if ($itemCount === 0 || $totalMinRequired === 0) {
            return new ItemsSet([]);
        }

        // 2. Build the Min-Cost Flow Network
        $source = 0;
        $sink = $itemCount + $groupCount + 1;
        $solver = new OfferFlowSolver($sink + 1);

        // Source -> Line Items (Cost = 0)
        for ($i = 0; $i < $itemCount; $i++) {
            $itemNode = 1 + $i;
            $lineItemQty = (int) $cartItems[$i]->getState('quantity');
            $solver->addEdge($source, $itemNode, $lineItemQty, 0);
        }

        // Line Items -> Groups (Cost = $rank)
        for ($i = 0; $i < $itemCount; $i++) {
            $itemNode = 1 + $i;
            $itemId = spl_object_id($cartItems[$i]);
            $lineItemQty = (int) $cartItems[$i]->getState('quantity');

            foreach ($groupSpecs as $gIndex => $spec) {
                if (isset($spec['itemRanks'][$itemId])) {
                    $groupNode = 1 + $itemCount + $gIndex;
                    $rankCost = $spec['itemRanks'][$itemId];

                    $solver->addEdge($itemNode, $groupNode, $lineItemQty, $rankCost);
                }
            }
        }

        // Groups -> Sink (Phase 1: Capacity = group min)
        $groupEdgeIndices = [];
        foreach ($groupSpecs as $gIndex => $spec) {
            $groupNode = 1 + $itemCount + $gIndex;
            $groupEdgeIndices[$gIndex] = $solver->addEdge($groupNode, $sink, $spec['min'], 0);
        }

        // 3. PHASE 1: Satisfy Minimums with lowest total rank cost
        $flowPhase1 = $solver->maxFlow($source, $sink);
        if ($flowPhase1 < $totalMinRequired) {
            return new ItemsSet([]);
        }

        // 4. PHASE 2: Prioritized Surplus Expansion
        foreach ($groupSpecs as $gIndex => $spec) {
            $additionalCapacity = $spec['max'] - $spec['min'];
            if ($additionalCapacity > 0) {
                $solver->increaseCapacity($groupEdgeIndices[$gIndex], $additionalCapacity);
                $solver->maxFlow($source, $sink);
            }
        }

        // 5. Extract assigned items
        $filteredItems = new ItemsSet([]);


        for ($i = 0; $i < $itemCount; $i++) {
            $itemNode = 1 + $i;
            $originalCartItem = $cartItems[$i];

            foreach ($solver->getOutgoingEdges($itemNode) as $edge) {
                if ($edge['flow'] > 0 && $edge['to'] > $itemCount && $edge['to'] < $sink) {
                    $gIndex = $edge['to'] - 1 - $itemCount;
                    $targetGroup = $groupSpecs[$gIndex]['group'];

                    $extractedVirtualItem = $originalCartItem->extract($edge['flow']);
                    $filteredItems->addItems(new ItemsSet([$extractedVirtualItem]), $targetGroup);
                }
            }
        }

        return $filteredItems;

    }

    private function resolveQuantityBoundsByQtyFilter(Collection $excludedFilters): array
    {
        $qtyFilter = $excludedFilters->find(fn(Filter $filter) => $filter->getType() === NumberOfItems::TYPE);

        if (!($qtyFilter instanceof NumberOfItems)) {
            return [1, PHP_INT_MAX];
        }

        return $qtyFilter->getBounds();
    }
}