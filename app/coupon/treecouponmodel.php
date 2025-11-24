<?php

namespace CouponsPlus\App\Coupon;

use Throwable;
use Exception;
use CouponsPlus\App\Offers\OffersSet;
use CouponsPlus\App\Conditions\ItemsSet;
use CouponsPlus\App\Coupon\Tree\Data\AppData;
use CouponsPlus\App\Coupon\Tree\TestableGroup;
use CouponsPlus\App\Offers\OffersSetCollection;
use CouponsPlus\App\Coupon\Abilities\CouponModel;
use CouponsPlus\App\Coupon\Tree\Data\AppDataLoader;
use CouponsPlus\App\Coupon\Tree\PassThroughTestableGroup;
use CouponsPlus\App\Coupon\Tree\Finders\GroveOffersDataFinder;
use CouponsPlus\App\Coupon\Tree\Factories\OfferSetsFromDataFactory;
use CouponsPlus\App\Coupon\Tree\Finders\ProductionGroveOffersDataFinderFactory;
use CouponsPlus\App\Coupon\Tree\Factories\ConditionFilterOrOfferFromDataFactory;
use CouponsPlus\App\Coupon\Tree\Factories\StandaloneProductionTestableGroupFactory;

class TreeCouponModel implements CouponModel
{
    const TYPE = 'tree';
    protected AppData $appData;

    private $coupon;
    private $groveSourceJson;
    /** @var GroveOffersDataFinder */
    private $groveOffersDataFinder;
    /** @var StandaloneProductionTestableGroupFactory */
    protected $testableGroupFactory;
    /** @var TestableGroup */
    protected $preconditionsTestableGroup;
    /** @var TestableGroup */
    protected $predatesTestableGroup;

    public function __construct(Coupon $coupon)
    {
        $appDataLoader = new AppDataLoader($coupon->getClassic());
        $this->appData = $appDataLoader->load();

        $this->coupon = $coupon;
        $this->groveSourceJson = $this->appData->grove->getSource();

        (object) $groveOffersDataFinderFactory = new ProductionGroveOffersDataFinderFactory($coupon->getClassic());

        try {
            $this->groveOffersDataFinder = $groveOffersDataFinderFactory->create($this->groveSourceJson, $this->appData->partialRelations->getSource(), $this->appData->version);
        } catch (Throwable $e) {
            throw new Exception(
                esc_html('Grove source JSON is not valid: ' . $e->getMessage() . '. Source: ' . $this->groveSourceJson)
            );
        }
        $testableGroupFactory = new StandaloneProductionTestableGroupFactory($coupon->getClassic());

        $this->preconditionsTestableGroup = $this->appData->preconditions->getData()? $testableGroupFactory->create($this->appData->preconditions->getSource()) : new TestableGroup(new PassThroughTestableGroup);
        $this->predatesTestableGroup = $this->appData->predates->getData()? $testableGroupFactory->create($this->appData->predates->getSource()) : new TestableGroup(new PassThroughTestableGroup);
    } 

    public function getModelType(): string
    {
        return static::TYPE;        
    } 

    public function hasConfigurationContent(): bool
    {
        return !empty($this->getRawGroveData());                
    } 

    public function isValid(): bool
    {
        /** @var OffersSetCollection */
        (object) $offers = $this->getOffers();

        return $offers->canBeApplied();
    } 

    /**
     * @return OffersSetCollection|OffersSet
     */
    public function getOffers()
    {
        if (!$this->precondtionsPassed()) {
            return new OffersSet([]);
        }

        (object) $offerSetsFromDataFactory = new OfferSetsFromDataFactory(
            new ConditionFilterOrOfferFromDataFactory($this->coupon->getClassic())
        );            

        return $offerSetsFromDataFactory->create($this->findOffersData());
    } 

    protected function getPreconditions() : TestableGroup
    {
        return $this->preconditionsTestableGroup;
    }

    public function precondtionsPassed() : bool
    {
        $allCartItems = ItemsSet::createFromAllCartItems();

        return $this->preconditionsTestableGroup->filterSet($allCartItems)->isValid() &&
            $this->predatesTestableGroup->filterSet($allCartItems)->isValid();
    }

    protected function findOffersData() : OffersSetCollection
    {
        return $this->groveOffersDataFinder->findOffers(ItemsSet::createFromAllCartItems());
    }
    
    protected function getRawGroveData() : array
    {
        return json_decode($this->getGroveSource()) ?: [];
    }

    protected function getGroveSource() : string
    {
        return $this->groveSourceJson;
    }
}