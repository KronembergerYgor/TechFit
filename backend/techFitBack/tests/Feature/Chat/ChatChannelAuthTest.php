<?php

namespace Tests\Feature\Chat;

use App\Models\Conversation;
use App\Models\TrainerStudent;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

/**
 * Autorização dos canais privados do WebSocket (POST /api/broadcasting/auth).
 * Usa o driver Reverb com chaves de teste: a assinatura é gerada localmente, sem servidor no ar.
 */
class ChatChannelAuthTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        config([
            'broadcasting.default' => 'reverb',
            'broadcasting.connections.reverb.key' => 'chave-teste',
            'broadcasting.connections.reverb.secret' => 'segredo-teste',
            'broadcasting.connections.reverb.app_id' => '1',
        ]);
        require base_path('routes/channels.php'); // registra os canais no driver Reverb
    }

    private function auth(string $canal)
    {
        return $this->postJson('/api/broadcasting/auth', ['socket_id' => '1234.5678', 'channel_name' => $canal]);
    }

    public function test_participantes_com_vinculo_ativo_entram_no_canal_da_conversa(): void
    {
        $personal = User::factory()->trainer()->create();
        $aluno = User::factory()->student()->create();
        $vinculo = TrainerStudent::create(['trainer_id' => $personal->id, 'student_id' => $aluno->id, 'active' => true]);
        $conversa = Conversation::create(['trainer_id' => $personal->id, 'student_id' => $aluno->id]);

        Sanctum::actingAs($aluno);
        $this->auth("private-conversation.{$conversa->id}")->assertOk()->assertJsonStructure(['auth']);

        Sanctum::actingAs(User::factory()->student()->create());
        $this->auth("private-conversation.{$conversa->id}")->assertForbidden();

        $vinculo->update(['active' => false]);
        Sanctum::actingAs($aluno);
        $this->auth("private-conversation.{$conversa->id}")->assertForbidden();
    }

    public function test_canal_pessoal_so_do_proprio_usuario(): void
    {
        $eu = User::factory()->student()->create();
        $outro = User::factory()->student()->create();
        Sanctum::actingAs($eu);

        $this->auth("private-user.{$eu->id}")->assertOk();
        $this->auth("private-user.{$outro->id}")->assertForbidden();
    }

    public function test_sem_login_nao_autoriza(): void
    {
        $this->auth('private-user.1')->assertUnauthorized();
    }
}
