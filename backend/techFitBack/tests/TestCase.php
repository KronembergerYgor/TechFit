<?php

namespace Tests;

use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use RuntimeException;

abstract class TestCase extends BaseTestCase
{
    /**
     * Trava de segurança: os testes com RefreshDatabase apagam e recriam todas as tabelas.
     * Só deixa rodar se o banco configurado for de testes (nome terminando em "_test"),
     * para nunca apagar o banco de desenvolvimento por engano.
     */
    protected function setUpTraits()
    {
        $banco = (string) config('database.connections.'.config('database.default').'.database');

        if (config('database.default') === 'mysql' && ! str_ends_with($banco, '_test')) {
            throw new RuntimeException("Testes bloqueados: o banco \"{$banco}\" não é de testes (o nome precisa terminar em _test). Veja o phpunit.xml.");
        }

        return parent::setUpTraits();
    }
}
