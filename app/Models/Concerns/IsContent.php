<?php

namespace App\Models\Concerns;

use Illuminate\Database\Eloquent\Builder;

/**
 * Shared behaviour for Service, Project, Product and Article: indexed listing columns plus the
 * full record in `data`.
 */
trait IsContent
{
    public function initializeIsContent(): void
    {
        $this->mergeCasts(['data' => 'array', 'featured' => 'boolean']);
        $this->mergeFillable(['slug', 'title', 'category', 'status', 'featured', 'sort', 'data', 'published_on', 'updated_on']);
    }

    public function scopePublished(Builder $query): Builder
    {
        return $query->where('status', 'published');
    }

    public function scopeOrdered(Builder $query): Builder
    {
        return $query->orderBy('sort')->orderBy('id');
    }

    /** The record as the public pages consume it: the stored data with the live columns on top. */
    public function toPublic(): array
    {
        return array_merge($this->data ?? [], ['slug' => $this->slug, 'featured' => $this->featured]);
    }
}
