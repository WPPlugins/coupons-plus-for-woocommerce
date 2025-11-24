<?php

namespace CouponsPlus\App\Coupon\Tree\Abilities;

interface WithNodeData
{
    public function getNode() : ?NodeData;
    public function setNode(NodeData $nodeData) : void;
}