<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminSeeder extends Seeder
{
    public function run(): void
    {
        // Create or update admin user — change credentials before deploying!
        User::updateOrCreate(
            ['email' => 'admin@lms.com'],
            [
                'name'     => 'LMS Admin',
                'email'    => 'admin@lms.com',
                'password' => Hash::make('Admin@12345'),
                'role'     => 'admin',
                'status'   => 1,
            ]
        );

        $this->command->info('✅ Admin user created: admin@lms.com / Admin@12345');
        $this->command->warn('⚠️  Change the admin password immediately after first login!');
    }
}
