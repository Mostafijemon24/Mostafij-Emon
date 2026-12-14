<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            // owner | editor | viewer
            $table->string('role')->default('viewer')->index();
        });

        // Content types share one shape: a few indexed columns for listing/filtering plus the
        // full record in `data` (same keys the design prototype used in site-data.js).
        foreach (['services', 'projects', 'products', 'articles'] as $name) {
            Schema::create($name, function (Blueprint $table) use ($name) {
                $table->id();
                $table->string('slug')->unique();
                $table->string('title');
                $table->string('category')->nullable()->index();
                $table->string('status')->default('published')->index(); // draft | published
                $table->boolean('featured')->default(false);
                $table->unsignedInteger('sort')->default(0);
                if ($name === 'articles') {
                    $table->date('published_on')->nullable();
                    $table->date('updated_on')->nullable();
                }
                $table->json('data');
                $table->timestamps();
            });
        }

        Schema::create('pages', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->string('route')->unique(); // e.g. "/", "/about"
            $table->string('template')->default('custom');
            $table->string('status')->default('published')->index(); // draft | published
            $table->string('h1')->nullable();
            $table->json('blocks')->nullable();
            $table->timestamp('published_at')->nullable();
            $table->timestamps();
        });

        Schema::create('seo_meta', function (Blueprint $table) {
            $table->id();
            $table->string('route')->unique(); // path of the page this row describes
            $table->string('seo_title')->nullable();
            $table->text('meta_description')->nullable();
            $table->string('focus_keyphrase')->nullable();
            $table->string('canonical')->nullable();
            $table->boolean('robots_index')->default(true);
            $table->boolean('robots_follow')->default(true);
            $table->string('og_title')->nullable();
            $table->string('og_image')->nullable();
            $table->string('schema_type')->nullable();
            $table->longText('schema_json')->nullable(); // optional extra JSON-LD nodes
            $table->timestamps();
        });

        Schema::create('media', function (Blueprint $table) {
            $table->id();
            $table->string('path')->unique();
            $table->string('type')->default('image');
            $table->string('folder')->nullable()->index();
            $table->string('alt')->nullable();
            $table->string('title')->nullable();
            $table->text('caption')->nullable();
            $table->unsignedInteger('width')->nullable();
            $table->unsignedInteger('height')->nullable();
            $table->unsignedInteger('bytes')->nullable();
            $table->string('source')->nullable();
            $table->string('license')->nullable();
            $table->timestamps();
        });

        Schema::create('redirects', function (Blueprint $table) {
            $table->id();
            $table->string('from_path')->unique();
            $table->string('to_path')->nullable(); // null for 410
            $table->unsignedSmallInteger('code')->default(301); // 301 | 302 | 410
            $table->boolean('active')->default(true);
            $table->unsignedInteger('hits')->default(0);
            $table->timestamps();
        });

        Schema::create('navigation_items', function (Blueprint $table) {
            $table->id();
            $table->string('key')->unique();
            $table->string('label');
            $table->string('href');
            $table->boolean('visible')->default(true);
            $table->unsignedInteger('sort')->default(0);
            $table->timestamps();
        });

        Schema::create('settings', function (Blueprint $table) {
            $table->string('key')->primary();
            $table->json('value')->nullable();
            $table->timestamps();
        });

        Schema::create('integrations', function (Blueprint $table) {
            $table->id();
            $table->string('key')->unique();
            $table->string('name');
            $table->text('description')->nullable();
            $table->text('credentials')->nullable(); // encrypted cast, never sent to the browser
            $table->string('status')->default('disconnected');
            $table->timestamp('connected_at')->nullable();
            $table->timestamps();
        });

        Schema::create('activity_log', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('action');
            $table->string('subject')->nullable();
            $table->json('meta')->nullable();
            $table->string('ip', 45)->nullable();
            $table->timestamp('created_at')->useCurrent()->index();
        });

        Schema::create('revisions', function (Blueprint $table) {
            $table->id();
            $table->string('subject_type');
            $table->unsignedBigInteger('subject_id');
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->json('data');
            $table->timestamp('created_at')->useCurrent();
            $table->index(['subject_type', 'subject_id']);
        });
    }

    public function down(): void
    {
        foreach (['revisions', 'activity_log', 'integrations', 'settings', 'navigation_items', 'redirects', 'media', 'seo_meta', 'pages', 'articles', 'products', 'projects', 'services'] as $t) {
            Schema::dropIfExists($t);
        }
        Schema::table('users', fn (Blueprint $table) => $table->dropColumn('role'));
    }
};
