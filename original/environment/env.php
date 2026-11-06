<?php

namespace CouponsPlus\Original\Environment;

use function \CouponsPlusDependencies\Rikudou\ArrayMergeRecursive\array_merge_recursive;

#[\AllowDynamicProperties]
Class Env
{
    private static $instance;
    private static $directory;
    private static $absoluteRootFilePath;
    private static $settings;
    private static array $envData;

    public static function set($absoluteFilePath)
    {
        // can't use plugin_dir_path as this object is also used in a non-wordpress command line environment
        if (function_exists('plugin_dir_path')) {
            static::$directory = plugin_dir_path($absoluteFilePath);
        } else {
            static::$directory = dirname($absoluteFilePath).'/';
        }

        static::$absoluteRootFilePath = $absoluteFilePath;
        static::$settings = json_decode(json_encode(require static::appDirectory('settings').'default.php'));
        static::$envData = self::loadEnvData();
    }

    public static function isWordPress()
    {
        return function_exists('add_action');
    }
    
    public static function settings()
    {
        return static::$settings;
    }

    public static function envData() : array
    {
        return static::$envData;
    }

    public static function id()
    {
        return strtoupper(static::$settings->app->id);
    }

    public static function shortId()
    {
        return strtolower(static::$settings->app->shortId);
    }

    public static function idLowerCase()
    {
        return strtolower(static::id());   
    }

    public static function getWithPrefix($text)
    {
        return static::idLowerCase() . "_{$text}";   
    }
    

    public static function pluginFileName() : string
    {
        return static::$envData['pluginFile'];
    }

    public static function absolutePluginFilePath()
    {
        return static::$directory . strtolower(static::pluginFileName());
    }

    public static function directory()
    {
        return static::$directory;
    }

    public static function getAppDirectory($registeredDirectory)
    {
        return static::appDirectory(static::$settings->directories->app->{$registeredDirectory});
    }

    public static function appDirectory($subDirectory = '')
    {
        $subDirectory = $subDirectory? "$subDirectory/" : '';
        return static::directory() . "app/{$subDirectory}";
    }

    public static function originalDirectory($subDirectory = '')
    {
        $subDirectory = $subDirectory? "$subDirectory/" : '';
        return static::directory() . "original/{$subDirectory}";
    }

    public static function testsDirectory($subDirectory = '')
    {
        $subDirectory = $subDirectory? "$subDirectory/" : '';
        return static::directory() . "tests/{$subDirectory}";
    }

    public static function directoryURI()
    {
        if (function_exists('plugin_dir_url')) {
            return plugin_dir_url(static::$absoluteRootFilePath);
        }
    }

    public static function uploadsDirectory()
    {
        return wp_upload_dir()['basedir'];
    }

    public static function textDomain()
    {
        return strtolower(static::id().'-international');
    }

    public static function database()
    {
        // for development only, not used live
        return (object) [
            'name' => 'social'
        ];
    }

    public static function isTesting()
    {
        return defined('COUPONS_PLUS_TESTING');
    }

    /**
     * @return mixed
     */
    public static function loadEnvData(?string $dir = null) : array
    {
        $srcDir = $dir ?: static::directory();
        $mainEnv = require $srcDir . '/env.php';
        $localEnv = [];

        $localEnvFile = $srcDir . '/env.local.php';
        $CIEnvFile = $srcDir . '/env.ci.php';

        if (file_exists($localEnvFile)) {
            $localEnv = require "$localEnvFile";
        }

        if (getenv('CI') && file_exists($CIEnvFile)) {
            // load the ci-specific env to be merged with the main env
            $localEnv = require "$CIEnvFile";
        }

        return array_merge_recursive($mainEnv, $localEnv);
    }
}