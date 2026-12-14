<?php

namespace Tests;

use Illuminate\Foundation\Testing\TestCase as BaseTestCase;

abstract class TestCase extends BaseTestCase
{
    /** Public pages depend on seeded Page rows, settings and navigation. */
    protected $seed = true;

    protected function setUp(): void
    {
        parent::setUp();
        // Feature tests assert on responses, not on built front-end assets.
        $this->withoutVite();
    }
}
