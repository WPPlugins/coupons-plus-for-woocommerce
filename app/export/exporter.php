<?php

namespace CouponsPlus\App\Export;

#[\AllowDynamicProperties]
Abstract Class Exporter
{
    abstract public function export(/*Mixed*/ $dataToExport) : string;
}
