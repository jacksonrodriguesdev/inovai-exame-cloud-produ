-- Remover assinatura duplicada e manter apenas a mais recente
DELETE FROM assinaturas 
WHERE clinica_id = '00000000-0000-0000-0000-000000000001' 
AND id = '6f554b8e-86e8-4466-a661-4bc18896f048';

-- Atualizar a assinatura restante para ter status padronizado
UPDATE assinaturas 
SET status = 'ativa',
    dias_restantes = 30,
    proximo_pagamento = CURRENT_DATE + INTERVAL '30 days'
WHERE clinica_id = '00000000-0000-0000-0000-000000000001';