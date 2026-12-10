from decimal import Decimal
from django.db import transaction
from django.db.models import F
from django.utils import timezone

from apps.contas.models import Conta
from apps.transacoes.models import Transacao


def registrar_transacao_de_transferencia(
    transferencia,
    categoria: str = "Meta / Transferência",
    forma_pag: str = "Smart Transfer",
) -> Transacao:
    """
    Registra a transferência concluída como DESPESA na conta de origem,
    atualiza o saldo da conta e evita duplicidade se já houver transação vinculada.
    """
    if transferencia.transacao_gerada_id:
        return transferencia.transacao_gerada

    with transaction.atomic():
        valor = Decimal(str(transferencia.valor))
        descricao = (
            transferencia.descricao
            or f"Smart Transfer - {transferencia.destinatario.nome}"
        )[:100]

        transacao = Transacao.objects.create(
            usuario=transferencia.usuario,
            conta=transferencia.conta_origem,
            descricao=descricao,
            valor=valor,
            tipo="DESPESA",
            categoria=categoria[:50],
            data_transacao=timezone.localdate(),
            forma_pag=forma_pag[:30],
        )

        Conta.objects.filter(pk=transferencia.conta_origem_id).update(
            saldo=F("saldo") - valor
        )

        if transferencia.conta_destino_id:
            Transacao.objects.create(
                usuario=transferencia.usuario,
                conta=transferencia.conta_destino,
                descricao=descricao,
                valor=valor,
                tipo="RECEITA",
                categoria=categoria[:50],
                data_transacao=timezone.localdate(),
                forma_pag=forma_pag[:30],
            )
            Conta.objects.filter(pk=transferencia.conta_destino_id).update(
                saldo=F("saldo") + valor
            )

        transferencia.transacao_gerada = transacao
        transferencia.status = transferencia.Status.CONCLUIDA
        transferencia.save(
            update_fields=["transacao_gerada", "status", "atualizado_em"]
        )

        return transacao