<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Inquiry extends Model
{
    /** Service choices on step 1 of the contact form: label => services-page slug (or null). */
    public const SERVICES = [
        'Website' => 'website-design',
        'SEO' => 'seo',
        'Google Business Profile' => 'google-business-profile',
        'WordPress plugin' => null,
        'AI tool' => null,
        'Maintenance' => 'website-maintenance',
        'E-commerce' => 'ecommerce',
        'Not sure yet' => null,
    ];

    /** Extra service labels offered only by the home page's short form. */
    public const EXTRA_SERVICES = ['SaaS product', 'SEO & GBP'];

    public const BUDGETS = ['Under $1k', '$1k – $5k', '$5k – $15k', '$15k+'];

    public const TIMELINES = ['ASAP', '1–3 months', '3–6 months', 'Flexible'];

    protected $fillable = ['service', 'budget', 'timeline', 'name', 'email', 'website', 'message', 'status', 'read_at'];

    protected $attributes = ['status' => 'new'];

    protected function casts(): array
    {
        return ['read_at' => 'datetime'];
    }

    /** Label for a `?service=slug` deep link from the services pages. */
    public static function serviceForSlug(?string $slug): ?string
    {
        if (! $slug) {
            return null;
        }

        return array_search($slug, self::SERVICES, true) ?: null;
    }
}
