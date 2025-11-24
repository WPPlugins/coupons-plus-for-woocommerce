<?php

namespace CouponsPlus\App\Coupon\Tree\Finders;

use CouponsPlus\Original\Environment\Env;
use CouponsPlus\App\Coupon\Tree\Testable\PathRecorderFilterableSet;
use CouponsPlus\App\Coupon\Tree\Factories\DataStructureFromJSONFactory;
use CouponsPlus\App\Coupon\Tree\Testable\ItemsSetSorterFromBranchFilterableSet;
use CouponsPlus\App\Coupon\Tree\Factories\TestableGroupDataFromStandardObjectFactory;
use CouponsPlus\App\Factory\FactoryOverloader;
use CouponsPlus\Original\Collections\Collection;
use WC_Coupon;
use CouponsPlus\App\Coupon\Tree\Data\Transformers\PartialTestableMergerTransformerFromRelations;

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
            new PathRecorderFilterableSet(
                new ItemsSetSorterFromBranchFilterableSet(
                    $itemsSetFiltererFromData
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
                                    new LeavesBranchRuntimeOffersFinder,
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

        return new GroveOffersDataFinder(
            $dataStructureFromJsonFactory->createFromSource($groveJsonSource, $version),
            $nodeOffersFinder
        );
    }
}