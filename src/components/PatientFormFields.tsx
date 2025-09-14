import React from 'react';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface PatientFormFieldsProps {
  formData: any;
  updateField: (field: string, value: string) => void;
  mode: 'create' | 'edit' | 'view';
}

const PatientFormFields = ({ formData, updateField, mode }: PatientFormFieldsProps) => {
  const isDisabled = mode === 'view';

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 bg-white/70 dark:bg-gray-900/70 p-6 rounded-xl border border-blue-100 dark:border-gray-800 shadow">
      {/* Nome */}
      <div className="space-y-2">
        <Label htmlFor="nome">Nome *</Label>
        <Input
          id="nome"
          value={formData.nome}
          onChange={(e) => updateField('nome', e.target.value)}
          required
          disabled={isDisabled}
        />
      </div>

      {/* CPF */}
      <div className="space-y-2">
        <Label htmlFor="cpf">CPF *</Label>
        <Input
          id="cpf"
          value={formData.cpf}
          onChange={(e) => updateField('cpf', e.target.value)}
          placeholder="000.000.000-00"
          maxLength={14}
          required
          disabled={isDisabled}
        />
      </div>

      {/* Data de Nascimento */}
      <div className="space-y-2">
        <Label htmlFor="data_nascimento">Data de Nascimento</Label>
        <Input
          id="data_nascimento"
          type="date"
          value={formData.data_nascimento}
          onChange={(e) => updateField('data_nascimento', e.target.value)}
          disabled={isDisabled}
        />
      </div>

      {/* Telefone */}
      <div className="space-y-2">
        <Label htmlFor="telefone">Telefone</Label>
        <Input
          id="telefone"
          value={formData.telefone}
          onChange={(e) => updateField('telefone', e.target.value)}
          placeholder="(11) 99999-9999"
          disabled={isDisabled}
        />
      </div>

      {/* Email */}
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          value={formData.email}
          onChange={(e) => updateField('email', e.target.value)}
          disabled={isDisabled}
        />
      </div>

      {/* Senha */}
      {mode !== 'view' && (
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="senha_acesso">
            Senha de Acesso {mode === 'create' ? '*' : '(opcional — deixe em branco para não alterar)'}
          </Label>
          <Input
            id="senha_acesso"
            type="password"
            value={formData.senha_acesso}
            onChange={(e) => updateField('senha_acesso', e.target.value)}
            required={mode === 'create'}
            disabled={isDisabled}
          />
          <p className="text-xs text-gray-500">
            Essa senha será usada pelo paciente para acessar o portal.
          </p>
        </div>
      )}
    </div>
  );
};

export default PatientFormFields;