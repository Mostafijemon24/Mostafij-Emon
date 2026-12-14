<?php

namespace Database\Seeders;

use App\Models\User;
// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call(SiteSeeder::class);

        // Public registration is disabled; the owner account comes from .env.
        if (config('site.admin_email') && config('site.admin_password')) {
            User::updateOrCreate(
                ['email' => config('site.admin_email')],
                ['name' => 'Mostafij Emon', 'password' => Hash::make(config('site.admin_password')), 'role' => 'owner'],
            );
        }
    }
}
