<?php

declare (strict_types=1);
/*
 * This file is part of the Yasumi package.
 *
 * Copyright (c) 2015 - 2023 AzuyaLabs
 *
 * For the full copyright and license information, please view the LICENSE
 * file that was distributed with this source code.
 *
 * @author Sacha Telgenhof <me at sachatelgenhof dot com>
 */
namespace CouponsPlusDependencies\Yasumi\Provider\Switzerland;

use CouponsPlusDependencies\Yasumi\Exception\UnknownLocaleException;
use CouponsPlusDependencies\Yasumi\Holiday;
use CouponsPlusDependencies\Yasumi\Provider\ChristianHolidays;
use CouponsPlusDependencies\Yasumi\Provider\DateTimeZoneFactory;
use CouponsPlusDependencies\Yasumi\Provider\Switzerland;
/**
 * Provider for all holidays in Obwalden (Switzerland).
 *
 * @see https://en.wikipedia.org/wiki/Obwalden
 */
class Obwalden extends Switzerland
{
    use ChristianHolidays;
    /**
     * Code to identify this Holiday Provider. Typically, this is the ISO3166 code corresponding to the respective
     * country or sub-region.
     */
    public const ID = 'CH-OW';
    /**
     * Initialize holidays for Obwalden (Switzerland).
     *
     * @throws \InvalidArgumentException
     * @throws UnknownLocaleException
     * @throws \Exception
     */
    public function initialize(): void
    {
        parent::initialize();
        $this->addHoliday($this->goodFriday($this->year, $this->timezone, $this->locale, Holiday::TYPE_OTHER));
        $this->addHoliday($this->corpusChristi($this->year, $this->timezone, $this->locale));
        $this->addHoliday($this->assumptionOfMary($this->year, $this->timezone, $this->locale, Holiday::TYPE_OTHER));
        $this->addHoliday($this->allSaintsDay($this->year, $this->timezone, $this->locale, Holiday::TYPE_OTHER));
        $this->addHoliday($this->immaculateConception($this->year, $this->timezone, $this->locale, Holiday::TYPE_OTHER));
        $this->addHoliday($this->stStephensDay($this->year, $this->timezone, $this->locale, Holiday::TYPE_OTHER));
        $this->addHoliday($this->newYearsDay($this->year, $this->timezone, $this->locale, Holiday::TYPE_OTHER));
        $this->addHoliday($this->christmasDay($this->year, $this->timezone, $this->locale, Holiday::TYPE_OTHER));
        $this->addHoliday($this->ascensionDay($this->year, $this->timezone, $this->locale, Holiday::TYPE_OTHER));
        $this->addHoliday($this->easterMonday($this->year, $this->timezone, $this->locale, Holiday::TYPE_OTHER));
        $this->addHoliday($this->pentecostMonday($this->year, $this->timezone, $this->locale, Holiday::TYPE_OTHER));
        $this->calculateBerchtoldsTag();
        $this->calculateBruderKlausenFest();
    }
    /**
     * Bruder-Klausen-Fest.
     *
     * @see http://www.lebendigetraditionen.ch/traditionen/00210/index.html?lang=en
     *
     * @throws \InvalidArgumentException
     * @throws UnknownLocaleException
     * @throws \Exception
     */
    private function calculateBruderKlausenFest(): void
    {
        if ($this->year >= 1947) {
            $this->addHoliday(new Holiday('bruderKlausenFest', ['de' => 'Bruder-Klausen-Fest'], new \DateTime($this->year . '-09-25', DateTimeZoneFactory::getDateTimeZone($this->timezone)), $this->locale, Holiday::TYPE_OTHER));
        } elseif ($this->year >= 1649) {
            $this->addHoliday(new Holiday('bruderKlausenFest', ['de' => 'Bruder-Klausen-Fest'], new \DateTime($this->year . '-09-21', DateTimeZoneFactory::getDateTimeZone($this->timezone)), $this->locale, Holiday::TYPE_OTHER));
        }
    }
}
