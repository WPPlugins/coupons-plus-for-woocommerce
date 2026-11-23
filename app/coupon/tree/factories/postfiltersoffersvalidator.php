<?php

namespace CouponsPlus\App\Coupon\Tree\Factories;

use CouponsPlus\App\Conditions\Abilities\TestableComposite;
use CouponsPlus\App\Conditions\ConditionsRegistrator;
use CouponsPlus\App\Conditions\Filter;
use CouponsPlus\App\Coupon\Tree\Data\DataWithSource;
use CouponsPlus\App\Coupon\Tree\Sets\Abilities\ItemsSetSource;
use CouponsPlus\App\Coupon\Tree\Sets\Abilities\ItemsSetSourcePath;
use CouponsPlus\App\Offers\OffersSet;
use CouponsPlus\App\Offers\OffersSetCollection;
use function CouponsPlus\App\Coupon\Tree\TestableHooks\usingOffersSet;

class PostFiltersOffersValidator implements OfferSetsFilter
{
    public function filter(OffersSetCollection $offersDataSetCollection): OffersSetCollection
    {
        return new OffersSetCollection(
            $offersDataSetCollection->getItems()->filter(function (OffersSet $offersSet): bool {
                // ideally this should be a node but anyway.
                // ok so here we'll filter the offersets that pass the depends-on-offer filters.
                // if the offerset does not have a source, pass it.
                /** @var ItemsSetSourcePath|null $source */
                $source = $offersSet->getOfferData()->getOfferItems()->getItemsUsedToMakeTheOfferEligibleOnly()->getSource();
                if (!$source) {
                    return true;
                }
                $testableComposite = $source->getTestableComposite();
                // if the offerset has not post filters, pass it
                if (!$this->checkChild($testableComposite)) {
                    return true;
                }
                // we do have a post filter validator, so let's run the filters again only now with the offers.
                // this is a validator and is job is not and never is to re-filter/mutate the filtered items. only to verify that these items work with the offer.
                // it's more the quickest path to solve the min. combined amount problem. this should be a little mmore complex though.
                return usingOffersSet($offersSet, fn() => $testableComposite->filterSet($offersSet->getItemsSet())->haveAny());

                // if it does, then only keep theoffers that pass the post filters.
            })->asArray()
        );
    }

    public function checkChildren(array $children): bool {
        foreach ($children as $child) {
            if ($this->checkChild($child)) {
                return true;
            }
        }

        return false;
    }

    public function checkChild(TestableComposite $testableComposite): bool {
        if (property_exists($testableComposite, 'testableGroups')) {
            return $this->checkChildren($testableComposite->testableGroups->asArray());
        }

        if (property_exists($testableComposite, 'testableGroup')) {
            return $this->checkChild($testableComposite->testableGroup);
        }

        // no children so this must be a filter. let's see...


        if ($testableComposite instanceof Filter && property_exists($testableComposite, 'postOffersValidator')) {
            return $testableComposite::$postOffersValidator;
        }

        return false;
    }
}