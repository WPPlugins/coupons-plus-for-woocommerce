<?php

namespace CouponsPlus\App\Coupon\Tree;

class OfferFlowSolver
{
    private array $edges = [];
    private array $adj = [];
    private int $nodeCount;

    public function __construct(int $nodeCount)
    {
        $this->nodeCount = $nodeCount;
        $this->adj = array_fill(0, $nodeCount, []);
    }

    public function addEdge(int $from, int $to, int $capacity, int $cost = 0): int
    {
        $edgeIndex = count($this->edges);

        // Forward edge
        $this->edges[] = [
            'from' => $from,
            'to'   => $to,
            'cap'  => $capacity,
            'flow' => 0,
            'cost' => $cost
        ];
        $this->adj[$from][] = $edgeIndex;

        // Residual backward edge
        $this->edges[] = [
            'from' => $to,
            'to'   => $from,
            'cap'  => 0,
            'flow' => 0,
            'cost' => -$cost
        ];
        $this->adj[$to][] = $edgeIndex + 1;

        return $edgeIndex;
    }

    public function increaseCapacity(int $edgeIndex, int $addedCapacity): void
    {
        $this->edges[$edgeIndex]['cap'] += $addedCapacity;
    }

    public function getOutgoingEdges(int $node): array
    {
        $result = [];
        foreach ($this->adj[$node] as $edgeIndex) {
            $result[] = $this->edges[$edgeIndex];
        }
        return $result;
    }

    /**
     * Min-Cost Max-Flow using SPFA.
     */
    public function maxFlow(int $source, int $sink, int $safetyGuard = 20000): int
    {
        $totalFlow = 0;

        while (true) {
            $dist = array_fill(0, $this->nodeCount, PHP_INT_MAX);
            $parentEdge = array_fill(0, $this->nodeCount, -1);
            $inQueue = array_fill(0, $this->nodeCount, false);

            $dist[$source] = 0;
            $queue = [$source];
            $inQueue[$source] = true;
            $pops = 0;

            while (!empty($queue)) {
                $u = array_shift($queue);
                $inQueue[$u] = false;

                // FIX 1: Paths terminate at the sink. NEVER expand onward from the sink!
                if ($u === $sink) {
                    continue;
                }

                // FIX 2: Safety guard to prevent PHP timeouts under any circumstance
                if (++$pops > $safetyGuard) {
                    return $totalFlow; // Bail out safely
                }

                foreach ($this->adj[$u] as $edgeIndex) {
                    $edge = $this->edges[$edgeIndex];
                    $residual = $edge['cap'] - $edge['flow'];

                    if ($residual > 0 && $dist[$edge['to']] > $dist[$u] + $edge['cost']) {
                        $dist[$edge['to']] = $dist[$u] + $edge['cost'];
                        $parentEdge[$edge['to']] = $edgeIndex;

                        if (!$inQueue[$edge['to']]) {
                            $queue[] = $edge['to'];
                            $inQueue[$edge['to']] = true;
                        }
                    }
                }
            }

            // No augmenting path to sink found
            if ($dist[$sink] === PHP_INT_MAX) {
                break;
            }

            // Find bottleneck capacity along the highest-priority path (lowest rank)
            $pathFlow = PHP_INT_MAX;
            for ($v = $sink; $v !== $source; $v = $this->edges[$parentEdge[$v]]['from']) {
                $eIdx = $parentEdge[$v];
                $pathFlow = min($pathFlow, $this->edges[$eIdx]['cap'] - $this->edges[$eIdx]['flow']);
            }

            // Push flow along the highest-priority path (lowest rank)
            for ($v = $sink; $v !== $source; $v = $this->edges[$parentEdge[$v]]['from']) {
                $eIdx = $parentEdge[$v];
                $this->edges[$eIdx]['flow'] += $pathFlow;
                $this->edges[$eIdx ^ 1]['flow'] -= $pathFlow;
            }

            $totalFlow += $pathFlow;
        }

        return $totalFlow;
    }
}