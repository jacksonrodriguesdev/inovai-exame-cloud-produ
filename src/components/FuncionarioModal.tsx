import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import bcrypt from 'bcryptjs';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useClinica } from '@/hooks/useClinica';

interface Funcionario {
  id: string;
  nome_completo: string;
  cpf: string;
  email?: string;
  telefone?: string;
  funcao: string;
  ativo: boolean;
  senha_hash?: string; // agora opcional
  created_at: string;
  updated_at?: string;
}

interface FuncionarioModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  funcionario?: Funcionario;
}

const formSchema = z.object({
  nome_completo: z.string().min(2, { message: "Nome deve ter pelo menos 2 caracteres." }),
  cpf: z.string().min(11, { message: "CPF deve ter 11 dígitos." }),
  email: z.string().email({ message: "Email inválido." }).optional().or(z.literal("")),
  telefone: z.string().min(8, { message: "Telefone deve ter pelo menos 8 caracteres." }).optional().or(z.literal("")),
  funcao: z.string().min(2, { message: "Função deve ter pelo menos 2 caracteres." }),
  ativo: z.boolean().default(true),
  senha: z.string().min(6, { message: "Senha deve ter pelo menos 6 caracteres." }).optional(),
});

type FuncionarioFormData = z.infer<typeof formSchema>;

const SALT_ROUNDS = 10;

const FuncionarioModal = ({ isOpen, onClose, onSuccess, funcionario }: FuncionarioModalProps) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const { clinica } = useClinica();

  const form = useForm<FuncionarioFormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      nome_completo: funcionario?.nome_completo || "",
      cpf: funcionario?.cpf || "",
      email: funcionario?.email || "",
      telefone: funcionario?.telefone || "",
      funcao: funcionario?.funcao || "",
      ativo: funcionario?.ativo || true,
      senha: '',
    },
  });

  useEffect(() => {
    if (funcionario) {
      form.reset({
        nome_completo: funcionario.nome_completo,
        cpf: funcionario.cpf,
        email: funcionario.email || "",
        telefone: funcionario.telefone || "",
        funcao: funcionario.funcao,
        ativo: funcionario.ativo,
        senha: '',
      });
    } else {
      form.reset({
        nome_completo: "",
        cpf: "",
        email: "",
        telefone: "",
        funcao: "",
        ativo: true,
        senha: '',
      });
    }
  }, [funcionario, form]);

  const onSubmit = async (data: FuncionarioFormData) => {
    setIsSubmitting(true);
    try {
      if (!clinica?.id) {
        toast({ title: "Erro", description: "Clínica não encontrada.", variant: "destructive" });
        return;
      }

      if (funcionario) {
        // Editar funcionário existente
        const updateData: any = {
          nome_completo: data.nome_completo,
          cpf: data.cpf,
          email: data.email || null,
          telefone: data.telefone || null,
          funcao: data.funcao,
          ativo: data.ativo,
          updated_at: new Date().toISOString(),
        };

        if (data.senha && data.senha.length >= 6) {
          updateData.senha_hash = await bcrypt.hash(data.senha, SALT_ROUNDS);
        }

        const { error } = await supabase
          .from('funcionarios')
          .update(updateData)
          .eq('id', funcionario.id);

        if (error) throw error;

        toast({ title: "Sucesso", description: "Funcionário editado com sucesso!" });
      } else {
        // Criar novo funcionário
        if (!data.senha || data.senha.length < 6) {
          toast({
            title: "Erro",
            description: "Senha deve ter pelo menos 6 caracteres.",
            variant: "destructive",
          });
          return;
        }

        const senhaHash = await bcrypt.hash(data.senha, SALT_ROUNDS);

        const { data: novoFuncionario, error } = await supabase
          .from('funcionarios')
          .insert({
            clinica_id: clinica.id,
            nome_completo: data.nome_completo,
            cpf: data.cpf,
            email: data.email || null,
            telefone: data.telefone || null,
            funcao: data.funcao,
            ativo: data.ativo,
            senha_hash: senhaHash,
          })
          .select()
          .single();

        if (error) throw error;

        toast({ title: "Sucesso", description: "Funcionário criado com sucesso!" });
      }

      onSuccess();
      onClose();
    } catch (error) {
      console.error("Erro no processo:", error);
      toast({ title: "Erro", description: "Ocorreu um erro. Tente novamente.", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{funcionario ? 'Editar Funcionário' : 'Novo Funcionário'}</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField control={form.control} name="nome_completo" render={({ field }) => (
                <FormItem>
                  <FormLabel>Nome Completo</FormLabel>
                  <FormControl><Input {...field} placeholder="Nome completo" /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="cpf" render={({ field }) => (
                <FormItem>
                  <FormLabel>CPF</FormLabel>
                  <FormControl><Input {...field} placeholder="CPF" /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField control={form.control} name="email" render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl><Input type="email" {...field} placeholder="Email" /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="telefone" render={({ field }) => (
                <FormItem>
                  <FormLabel>Telefone</FormLabel>
                  <FormControl><Input type="tel" {...field} placeholder="Telefone" /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField control={form.control} name="funcao" render={({ field }) => (
                <FormItem>
                  <FormLabel>Função</FormLabel>
                  <FormControl><Input {...field} placeholder="Função" /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="ativo" render={({ field }) => (
                <FormItem>
                  <FormLabel>Status</FormLabel>
                  <FormControl>
                    <Select onValueChange={(v) => field.onChange(v === "true")} value={field.value.toString()}>
                      <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="true">Ativo</SelectItem>
                        <SelectItem value="false">Inativo</SelectItem>
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </div>

            <FormField control={form.control} name="senha" render={({ field }) => (
              <FormItem>
                <FormLabel>Senha {funcionario ? '(preencha apenas se quiser alterar)' : ''}</FormLabel>
                <FormControl><Input type="password" {...field} placeholder="Senha" /></FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <div className="flex flex-col gap-2 pt-4">
              <Button type="submit" disabled={isSubmitting} className="w-full">
                {isSubmitting ? 'Salvando...' : (funcionario ? 'Salvar' : 'Criar')}
              </Button>
              <Button type="button" variant="outline" onClick={onClose} className="w-full">
                Cancelar
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default FuncionarioModal;