<?php

namespace Tests\Feature\Profile;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

/** "Configurações": dados da conta, senha, foto e exclusão */
class ProfileTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    protected function setUp(): void
    {
        parent::setUp();
        $this->user = User::factory()->student()->create(['email' => 'aluno@techfit.test']);
        Sanctum::actingAs($this->user);
    }

    public function test_mostra_e_atualiza_dados_aceitando_celular_com_mascara(): void
    {
        $this->getJson('/api/profile')->assertOk()->assertJsonPath('data.profile', 'aluno');

        $this->putJson('/api/profile', ['name' => 'Novo Nome', 'email' => 'novo@techfit.test', 'cell_phone' => '(11)98765-4321'])
            ->assertOk()
            ->assertJsonPath('data.name', 'Novo Nome')
            ->assertJsonPath('data.cell_phone', '11987654321');
    }

    public function test_email_de_outro_usuario_nao_pode(): void
    {
        User::factory()->create(['email' => 'ocupado@techfit.test']);

        $this->putJson('/api/profile', ['name' => 'X', 'email' => 'ocupado@techfit.test'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('email');
    }

    public function test_troca_senha_exige_a_atual(): void
    {
        $this->putJson('/api/profile/password', ['current_password' => 'errada', 'password' => 'novasenha123', 'password_confirmation' => 'novasenha123'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('current_password');

        $this->putJson('/api/profile/password', ['current_password' => 'password', 'password' => 'novasenha123', 'password_confirmation' => 'novasenha123'])
            ->assertOk();

        $this->assertTrue(Hash::check('novasenha123', $this->user->fresh()->password));
    }

    public function test_envia_e_remove_foto(): void
    {
        Storage::fake('public');

        $url = $this->post('/api/profile/photo', ['photo' => UploadedFile::fake()->create('foto.jpg', 100, 'image/jpeg')], ['Accept' => 'application/json'])
            ->assertOk()
            ->json('data.avatar_url');

        $this->assertNotNull($url);
        Storage::disk('public')->assertExists($this->user->fresh()->avatar_path);

        $this->deleteJson('/api/profile/photo')->assertOk()->assertJsonPath('data.avatar_url', null);
    }

    public function test_exclui_conta_com_senha_correta(): void
    {
        $this->deleteJson('/api/profile', ['password' => 'errada'])->assertUnprocessable();
        $this->assertDatabaseHas('users', ['id' => $this->user->id]);

        $this->deleteJson('/api/profile', ['password' => 'password'])->assertOk();
        $this->assertDatabaseMissing('users', ['id' => $this->user->id]);
    }
}
