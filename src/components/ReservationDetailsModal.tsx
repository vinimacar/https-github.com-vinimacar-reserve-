import React, { useState } from 'react';
import {
  X,
  Calendar,
  Clock,
  MapPin,
  User,
  Users,
  BookOpen,
  Wrench,
  FileText,
  Printer,
  Trash2,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Shield,
  Tag,
} from 'lucide-react';
import { Reservation } from '../types';
import { useReservations } from '../context/ReservationContext';
import { useAuth } from '../context/AuthContext';

interface ReservationDetailsModalProps {
  reservation: Reservation | null;
  isOpen: boolean;
  onClose: () => void;
  onOpenReceipt: (res: Reservation) => void;
}

export const ReservationDetailsModal: React.FC<ReservationDetailsModalProps> = ({
  reservation,
  isOpen,
  onClose,
  onOpenReceipt,
}) => {
  const { cancelReservation, deleteReservation, approveReservation, rejectReservation, rooms } =
    useReservations();
  const { currentUser, isAdmin } = useAuth();
  const [cancelReason, setCancelReason] = useState<string>('');
  const [showCancelPrompt, setShowCancelPrompt] = useState<boolean>(false);

  if (!isOpen || !reservation) return null;

  const room = rooms.find((r) => r.id === reservation.roomId);
  const isOwner = currentUser && currentUser.id === reservation.userId;
  const canManage = isAdmin || isOwner;

  const handleCancel = () => {
    cancelReservation(reservation.id, cancelReason);
    setShowCancelPrompt(false);
    onClose();
  };

  const handleDelete = () => {
    if (window.confirm('Tem certeza que deseja excluir permanentemente esta reserva?')) {
      deleteReservation(reservation.id);
      onClose();
    }
  };

  const handleApprove = () => {
    approveReservation(reservation.id, 'Aprovado pela coordenação');
    onClose();
  };

  const handleReject = () => {
    const reason = prompt('Informe o motivo da recusa:') || 'Horário indisponível';
    rejectReservation(reservation.id, reason);
    onClose();
  };

  // Format Date in Portuguese
  const formatDateBR = (isoDate: string) => {
    try {
      const parts = isoDate.split('-');
      const d = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
      return d.toLocaleDateString('pt-BR', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    } catch {
      return isoDate;
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 flex flex-col">
        {/* Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center">
              <Calendar className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Detalhes do Agendamento</h3>
              <p className="text-xs text-slate-400 font-mono">ID: {reservation.id.slice(0, 14)}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5 text-xs text-slate-700 overflow-y-auto max-h-[80vh]">
          {/* Status & Lab header banner */}
          <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-2xl border border-slate-200">
            <div>
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">Espaço Reservado</p>
              <h4 className="text-sm font-black text-slate-900 mt-0.5">{reservation.roomName}</h4>
              <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                <MapPin className="w-3 h-3 text-blue-600" />
                {room?.location || 'Prédio Principal'}
              </p>
            </div>
            <span
              className={`text-[11px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider ${
                reservation.status === 'CONFIRMED'
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                  : reservation.status === 'PENDING'
                  ? 'bg-amber-100 text-amber-800 border border-amber-300'
                  : 'bg-red-100 text-red-800 border border-red-300'
              }`}
            >
              {reservation.status === 'CONFIRMED'
                ? '✓ Confirmada'
                : reservation.status === 'PENDING'
                ? '⏳ Pendente de Aprovação'
                : '✕ Cancelada'}
            </span>
          </div>

          {/* Teacher Info Card */}
          <div className="p-3 bg-blue-50/60 rounded-2xl border border-blue-100 flex items-center space-x-3">
            {reservation.userAvatar ? (
              <img
                src={reservation.userAvatar}
                alt={reservation.userName}
                className="w-10 h-10 rounded-full border border-blue-300"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center">
                {reservation.userName.charAt(0)}
              </div>
            )}
            <div className="flex-1">
              <div className="flex items-center space-x-1.5">
                <p className="font-bold text-slate-900 text-xs">{reservation.userName}</p>
                {isOwner && (
                  <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-blue-600 text-white uppercase">
                    Você
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-500">{reservation.userEmail}</p>
            </div>
          </div>

          {/* Key Schedule Information */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide flex items-center gap-1">
                <Calendar className="w-3 h-3 text-blue-600" />
                Data
              </p>
              <p className="font-bold text-slate-900 mt-1 capitalize">{formatDateBR(reservation.date)}</p>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide flex items-center gap-1">
                <Clock className="w-3 h-3 text-indigo-600" />
                Aulas / Horário
              </p>
              <p className="font-bold text-slate-900 mt-1">{reservation.periodLabels}</p>
            </div>
          </div>

          {/* Academic details */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide flex items-center gap-1">
                <Users className="w-3 h-3 text-emerald-600" />
                Turma & Alunos
              </p>
              <p className="font-bold text-slate-900 mt-1">{reservation.turma}</p>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {reservation.numberOfStudents || 30} estudantes previstos
              </p>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide flex items-center gap-1">
                <BookOpen className="w-3 h-3 text-purple-600" />
                Disciplina
              </p>
              <p className="font-bold text-slate-900 mt-1">{reservation.disciplina}</p>
            </div>
          </div>

          {/* Activity Goal */}
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide flex items-center gap-1 mb-1">
              <FileText className="w-3 h-3 text-amber-600" />
              Objetivo Pedagógico / Conteúdo da Atividade
            </p>
            <p className="text-slate-800 font-medium leading-relaxed bg-white p-2.5 rounded-lg border border-slate-200">
              {reservation.subjectTopic}
            </p>
          </div>

          {/* Requested Hardware & Equipment */}
          {reservation.requestedEquipment && reservation.requestedEquipment.length > 0 && (
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide flex items-center gap-1 mb-1.5">
                <Wrench className="w-3 h-3 text-indigo-600" />
                Equipamentos Solicitados
              </p>
              <div className="flex flex-wrap gap-1.5">
                {reservation.requestedEquipment.map((eq, i) => (
                  <span
                    key={i}
                    className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-900 font-semibold border border-indigo-200 text-[11px]"
                  >
                    {eq}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Observations */}
          {reservation.observations && (
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">
                Observações Adicionais
              </p>
              <p className="text-slate-600 italic">{reservation.observations}</p>
            </div>
          )}

          {/* Admin Note if any */}
          {reservation.adminNote && (
            <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-amber-900">
              <p className="text-[10px] font-bold uppercase tracking-wide flex items-center gap-1">
                <Shield className="w-3 h-3 text-amber-600" />
                Nota da Administração
              </p>
              <p className="text-xs font-semibold mt-0.5">{reservation.adminNote}</p>
            </div>
          )}

          {/* Cancel prompt dialog */}
          {showCancelPrompt && (
            <div className="p-4 bg-red-50 rounded-2xl border border-red-200 space-y-2 animate-in fade-in duration-150">
              <p className="font-bold text-red-900 text-xs">Confirmar Cancelamento da Reserva?</p>
              <p className="text-[11px] text-red-700">
                O horário ficará imediatamente disponível para outros professores agendarem.
              </p>
              <input
                type="text"
                placeholder="Motivo do cancelamento (opcional)..."
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                className="w-full p-2 bg-white border border-red-300 rounded-xl text-xs focus:ring-2 focus:ring-red-500"
              />
              <div className="flex justify-end space-x-2 pt-1">
                <button
                  onClick={() => setShowCancelPrompt(false)}
                  className="px-3 py-1 bg-white hover:bg-slate-100 text-slate-700 rounded-lg text-xs font-bold border border-slate-200"
                >
                  Voltar
                </button>
                <button
                  onClick={handleCancel}
                  className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-bold shadow"
                >
                  Sim, Cancelar
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="bg-slate-50 px-6 py-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex items-center space-x-2">
            <button
              onClick={() => {
                onOpenReceipt(reservation);
                onClose();
              }}
              className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 font-bold text-xs shadow-xs transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4 text-blue-600" />
              <span>Imprimir Comprovante</span>
            </button>

            {isAdmin && (
              <button
                onClick={handleDelete}
                className="p-2 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                title="Excluir Permanentemente (Admin)"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center space-x-2">
            {isAdmin && reservation.status === 'PENDING' && (
              <>
                <button
                  onClick={handleReject}
                  className="px-3.5 py-2 rounded-xl bg-red-100 hover:bg-red-200 text-red-800 font-bold text-xs transition-colors cursor-pointer"
                >
                  Recusar
                </button>
                <button
                  onClick={handleApprove}
                  className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow transition-colors cursor-pointer"
                >
                  Aprovar Reserva
                </button>
              </>
            )}

            {canManage && reservation.status !== 'CANCELLED' && !showCancelPrompt && (
              <button
                onClick={() => setShowCancelPrompt(true)}
                className="px-4 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 font-bold text-xs border border-red-200 transition-colors cursor-pointer"
              >
                Cancelar Reserva
              </button>
            )}

            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-xs transition-colors cursor-pointer"
            >
              Fechar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
