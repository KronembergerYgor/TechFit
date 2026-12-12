<?php

namespace Tests\Feature\Chat;

use App\Events\MessageSent;
use App\Events\MessagesRead;
use App\Models\Conversation;
use App\Models\TrainerStudent;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Event;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

/** Chat aluno <-> personal: só com vínculo ativo */
class ChatTest extends TestCase
{
    use RefreshDatabase;

    private User $personal;

    private User $aluno;

    protected function setUp(): void
    {
        parent::setUp();
        Event::fake([MessageSent::class, MessagesRead::class]);

        $this->personal = User::factory()->trainer()->create(['name' => 'Carlos']);
        $this->aluno = User::factory()->student()->create(['name' => 'Ana']);
        TrainerStudent::create(['trainer_id' => $this->personal->id, 'student_id' => $this->aluno->id, 'active' => true]);
    }

    private function conversa(): Conversation
    {
        return Conversation::firstOrCreate(['trainer_id' => $this->personal->id, 'student_id' => $this->aluno->id]);
    }

    public function test_contatos_sao_os_vinculos_ativos(): void
    {
        $semVinculo = User::factory()->trainer()->create();
        $inativo = User::factory()->trainer()->create();
        TrainerStudent::create(['trainer_id' => $inativo->id, 'student_id' => $this->aluno->id, 'active' => false]);

        Sanctum::actingAs($this->aluno);
        $this->getJson('/api/chat/contacts')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.name', 'Carlos')
            ->assertJsonPath('data.0.profile', 'personal')
            ->assertJsonPath('data.0.conversation_id', null);

        $this->assertNotNull($semVinculo);
    }

    public function test_abre_conversa_so_com_vinculo_ativo_e_reaproveita(): void
    {
        Sanctum::actingAs($this->aluno);

        $id = $this->postJson('/api/chat/conversations', ['participant_id' => $this->personal->id])
            ->assertCreated()
            ->assertJsonPath('data.participant.name', 'Carlos')
            ->json('data.id');
        $this->postJson('/api/chat/conversations', ['participant_id' => $this->personal->id])->assertOk()->assertJsonPath('data.id', $id);

        $estranho = User::factory()->trainer()->create();
        $this->postJson('/api/chat/conversations', ['participant_id' => $estranho->id])->assertForbidden();
    }

    public function test_envia_mensagem_transmite_evento_e_conta_nao_lidas(): void
    {
        $conversa = $this->conversa();

        Sanctum::actingAs($this->aluno);
        $this->postJson("/api/chat/conversations/{$conversa->id}/messages", ['body' => '  Oi, professor!  '])
            ->assertCreated()
            ->assertJsonPath('data.body', 'Oi, professor!')
            ->assertJsonPath('data.sender_id', $this->aluno->id);

        Event::assertDispatched(MessageSent::class, fn (MessageSent $e) => $e->recipientId === $this->personal->id
            && collect($e->broadcastOn())->pluck('name')->all() === ['private-conversation.'.$conversa->id, 'private-user.'.$this->personal->id]);

        Sanctum::actingAs($this->personal);
        $this->getJson('/api/chat/conversations')
            ->assertOk()
            ->assertJsonPath('data.0.participant.name', 'Ana')
            ->assertJsonPath('data.0.unread_count', 1)
            ->assertJsonPath('data.0.last_message.body', 'Oi, professor!');
        $this->getJson('/api/chat/unread-count')->assertJsonPath('count', 1);
    }

    public function test_marca_como_lida_e_avisa_quem_enviou(): void
    {
        $conversa = $this->conversa();
        $conversa->messages()->create(['sender_id' => $this->aluno->id, 'body' => 'Mensagem 1']);
        $conversa->messages()->create(['sender_id' => $this->personal->id, 'body' => 'Minha resposta']);

        Sanctum::actingAs($this->personal);
        $this->postJson("/api/chat/conversations/{$conversa->id}/read")->assertOk()->assertJsonPath('marked', 1);
        $this->postJson("/api/chat/conversations/{$conversa->id}/read")->assertOk()->assertJsonPath('marked', 0);

        Event::assertDispatchedTimes(MessagesRead::class, 1);
        $this->getJson('/api/chat/unread-count')->assertJsonPath('count', 0);
    }

    public function test_historico_paginado_em_ordem_cronologica(): void
    {
        $conversa = $this->conversa();
        foreach (range(1, 35) as $i) {
            $conversa->messages()->create(['sender_id' => $this->aluno->id, 'body' => "Mensagem {$i}"]);
        }

        Sanctum::actingAs($this->personal);
        $pagina = $this->getJson("/api/chat/conversations/{$conversa->id}/messages")
            ->assertOk()
            ->assertJsonCount(30, 'data')
            ->assertJsonPath('has_more', true)
            ->assertJsonPath('data.0.body', 'Mensagem 6')
            ->assertJsonPath('data.29.body', 'Mensagem 35');

        $maisAntiga = $pagina->json('data.0.id');
        $this->getJson("/api/chat/conversations/{$conversa->id}/messages?before_id={$maisAntiga}")
            ->assertJsonCount(5, 'data')
            ->assertJsonPath('has_more', false)
            ->assertJsonPath('data.0.body', 'Mensagem 1');
    }

    public function test_quem_nao_participa_recebe_404_e_vinculo_inativo_403(): void
    {
        $conversa = $this->conversa();

        Sanctum::actingAs(User::factory()->student()->create());
        $this->getJson("/api/chat/conversations/{$conversa->id}/messages")->assertNotFound();
        $this->postJson("/api/chat/conversations/{$conversa->id}/messages", ['body' => 'intruso'])->assertNotFound();

        TrainerStudent::query()->update(['active' => false]);
        Sanctum::actingAs($this->aluno);
        $this->postJson("/api/chat/conversations/{$conversa->id}/messages", ['body' => 'oi'])->assertForbidden();
        $this->getJson('/api/chat/conversations')->assertJsonCount(0, 'data');
    }

    public function test_mensagem_vazia_ou_longa_demais(): void
    {
        $conversa = $this->conversa();
        Sanctum::actingAs($this->aluno);

        $this->postJson("/api/chat/conversations/{$conversa->id}/messages", ['body' => '   '])->assertUnprocessable();
        $this->postJson("/api/chat/conversations/{$conversa->id}/messages", ['body' => str_repeat('a', 2001)])->assertUnprocessable();
        Event::assertNotDispatched(MessageSent::class);
    }
}
