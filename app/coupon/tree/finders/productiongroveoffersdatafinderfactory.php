<?php

namespace CouponsPlus\App\Coupon\Tree\Finders;

use CouponsPlus\App\Coupon\Tree\Testable\IgnoringFiltersFromBranchFilterableSet;
use CouponsPlus\App\Coupon\Tree\Testable\PreFilterItemsFromBranchFilterableSet;
use WC_Coupon;
use CouponsPlus\Original\Environment\Env;
use CouponsPlus\App\Factory\FactoryOverloader;
use CouponsPlus\Original\Collections\Collection;
use CouponsPlus\App\Coupon\Tree\Testable\PathRecorderFilterableSet;
use CouponsPlus\App\Coupon\Tree\Testable\ItemSetUsingBranchFilterableSet;
use CouponsPlus\App\Coupon\Tree\Factories\MultiOffersBranchNodeVirtualizer;
use CouponsPlus\App\Coupon\Tree\Testable\ItemsSetSorterFromBranchFilterableSet;
use CouponsPlus\App\Coupon\Tree\Factories\ConditionFilterOrOfferFromDataFactory;
use CouponsPlus\App\Coupon\Tree\OfferItemsSetFilters\OffersItemsSetResolverFromData;

class ProductionGroveOffersDataFinderFactory
{
    private WC_Coupon $coupon;

    public function __construct(WC_Coupon $coupon)
    {
        $this->coupon = $coupon;
    } 

    public function create(string $groveJsonSource, string $partialRelationsSource = '[]', int $version = 0) : GroveOffersDataFinder
    {
        $itemsSetFiltererFromDataFactory = new ItemsSetFiltererFromDataFactory;
        $itemsSetFiltererFromData = $itemsSetFiltererFromDataFactory->create($this->coupon);

        (object) $nodeOffersFinder = new RuntimeNodeOffersFinder(
            // The path Recorder needs to be the very last (or first depending on the pov) so that paths are recorded correctly.
            new PathRecorderFilterableSet(
                new ItemSetUsingBranchFilterableSet(
                    new ItemsSetSorterFromBranchFilterableSet(
                        new IgnoringFiltersFromBranchFilterableSet(
                            // here we have to add another composite class:
                            // we'll tell exclude items using the branch. for example:
                            // branch will check if its an offers branch. if so, it will ask each offer to provide a pre-emptitive excluding items so that
                            // the buyxgety branch can, for example, filter the products that are gifts.
                            // eg: the buyxgety if in mode: "products", will filter one (or whatever the quantity) product a and then the resutling items will be passed as usual.
                            // the problem might be on re-runs (eg: when the buyxgety wants to query the cart again, in such scenario we could use another hook to tell it to not exclude the products in this run.)

                            // be careful not to exclude ALL of product a, only 1 (or the qty set by the user), so that if we have more of prod a in the cart they may be eligible too.
                            // be also careful on the "advanced" mode and only try supporting the "products" filter on advanced mode. or maybe even run the filters and select only 1, the cheapest and that one exclude from the itemsset. i dont know though becaseu if they have 1 prodcut and that is eligible then excluding it might make the discount not pass and we might want to pass it when only 1 so do not do it on filters like this. For specidic prodcuts it works becase the alt is to use getx.
                            new PreFilterItemsFromBranchFilterableSet($itemsSetFiltererFromData)
                        )
                    )
                )
            ),
            new EmptyOffersOnEmptyItemsSetOffersFinderFromBranch(
                new RuntimeOffersFinderFromBranch(
                    new FactoryOverloader(
                        new Collection(apply_filters(
                            /**
                             * Register additional FindableOffersFromBranch implementations here.
                             *
                             * Coupons+ Pro for example, registers the very complex TieredBranchRuntimeOffersFinder
                             * that has several algorithms for handling tiered branches
                             */
                            Env::getWithPrefix('Grove.Offers.Finders'),
                            [
                                    new LeavesBranchRuntimeOffersFinder(
                                        new OffersItemsSetResolverFromData(new ConditionFilterOrOfferFromDataFactory($this->coupon))),

                                ],
                                $itemsSetFiltererFromData
                            )
                        )
                    )
                )
          )
        );

        do_action(Env::getWithPrefix('Grove.Offers.Finders.Initialized'), $nodeOffersFinder);

        /** @noinspection JsonEncodingApiUsageInspection */
        (object) $dataStructureFromJsonFactory = (new ProductionDataStructureFromJSONFactory())->create($partialRelationsSource);

        (object) $treesVirtualizer = new MultiOffersBranchNodeVirtualizer(
            $dataStructureFromJsonFactory->createFromSource($groveJsonSource, $version)
        );

        return new GroveOffersDataFinder(
            $treesVirtualizer->virtualize(),
            $nodeOffersFinder
        );
    }
}