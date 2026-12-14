<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SeoMeta extends Model
{
    protected $table = 'seo_meta';

    protected $guarded = [];

    protected function casts(): array
    {
        return ['robots_index' => 'boolean', 'robots_follow' => 'boolean'];
    }
}
