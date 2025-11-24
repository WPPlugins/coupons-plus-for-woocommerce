<?php

namespace CouponsPlus\App\Coupon\Tree\Finders;

use CouponsPlus\App\Conditions\ItemsSet;
use CouponsPlus\App\Coupon\Abilities\OffersSetFinder;
use CouponsPlus\App\Coupon\CartComponentsSet;
use CouponsPlus\App\Coupon\Tree\Abilities\FindableOffersFromNode;
use CouponsPlus\App\Coupon\Tree\Abilities\Grove;
use CouponsPlus\App\Coupon\Tree\Abilities\NodeData;
use CouponsPlus\App\Offers\OffersSetCollection;

class GroveOffersDataFinder implements OffersSetFinder
{
    protected $grove;
    protected $nodeOffersFinder;

    public function __construct(
        Grove $grove,
        /**
         * This one's a decorator
         * it has an exception catcher that will return an empty CartComponentsSet when encountering an exception
         */
        FindableOffersFromNode $nodeOffersFinder
    ) {
        $this->grove = $grove;
        $this->nodeOffersFinder = $nodeOffersFinder;
    }

    /**
     * Returns a OffersSetCollection with a collection of *OffersDataSet** object
     *
     * This returns only the offers data, not the actual offer objects.
     */
    public function findOffers(ItemsSet $itemsSet): CartComponentsSet
    {
        (object) $offersSetCollection = new OffersSetCollection([]);

        /** @var NodeData $tree */
        foreach ($this->grove->getTrees()->asArray() as $treeRootNode) {
            (object) $offersSetCollectionForCurrentTree = $this->nodeOffersFinder->findOffers(
                $itemsSet->withoutCollectionOf($offersSetCollection->getItemSets()),
                $treeRootNode
            );

            if ($offersSetCollectionForCurrentTree->getItems()->haveAny()) {
                $offersSetCollection->getItems()->push($offersSetCollectionForCurrentTree);
                // here we'll add the cart items from the offfer sets to the $itemstoignore passed to the next tree
            }
        }

        return $offersSetCollection;
    }        
}