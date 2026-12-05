import React, { useState, useEffect } from 'react';
import { KeyRound, Eye, EyeOff, Lock, CheckCircle2, User } from 'lucide-react';
import { adminApi } from '../../services/api';
import { useAdmin } from '../../context/AdminContext';

interface AdminResetPasswordPanelProps {
  idUsuario?: number;
  username?: string;
  nombreCompleto: string;
  idOrganizacion?: number | null;
  tipoEntidad?: 'EMPLEADO' | 'ACUDIENTE';
  idEntidad?: number;
  idUsuarioAdmin?: number;
  onAccesoCreado?: (idUsuario: number, username: string) => void;
}

export const AdminResetPasswordPanel: React.FC<AdminResetPasswordPanelProps> = ({
  idUsuario,
  username,
  nombreCompleto,
  idOrganizacion,
  tipoEntidad,
  idEntidad,
  idUsuarioAdmin,
  onAccesoCreado
}) => {
  const { showToast } = useAdmin();
  const [nuevoUsername, setNuevoUsername] = useState('');
  const [claveNueva, setClaveNueva] = useState('');
  const [confirmarClave, setConfirmarClave] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setNuevoUsername('');
    setClaveNueva('');
    setConfirmarClave('');
    setShowPass(false);
  }, [idUsuario, idEntidad]);

  const handleActualizarClave = async () => {
    if (!claveNueva || claveNueva.length < 6) {
      showToast('La nueva contraseña debe tener al menos 6 caracteres.', 'alert');
      return;
    }
    if (claveNueva !== confirmarClave) {
      showToast('Las contraseñas no coinciden.', 'alert');
      return;
    }

    if (!idUsuario) {
      const cleanUser = nuevoUsername.trim().toLowerCase();
      if (!cleanUser || cleanUser.length < 3 || /\s/.test(cleanUser)) {
        showToast('El usuario debe tener al menos 3 caracteres y sin espacios.', 'alert');
        return;
      }
      if (!tipoEntidad || !idEntidad) {
        showToast('No se encontró la referencia del perfil.', 'alert');
        return;
      }

      setSaving(true);
      try {
        const resp = await adminApi.auth.asignarAcceso({
          tipoEntidad,
          idEntidad,
          username: cleanUser,
          claveNueva,
          idOrganizacion,
          idUsuarioAdmin
        });
        if (resp?.success && resp.idUsuario) {
          setNuevoUsername('');
          setClaveNueva('');
          setConfirmarClave('');
          onAccesoCreado?.(resp.idUsuario, resp.username || cleanUser);
          showToast(`✅ Usuario "${resp.username || cleanUser}" creado y clave asignada`, 'success');
        } else {
          showToast(resp?.error || resp?.message || 'No se pudo asignar el usuario.', 'alert');
        }
      } catch (err: any) {
        showToast(err.message || 'Error al asignar usuario y contraseña.', 'alert');
      } finally {
        setSaving(false);
      }
      return;
    }

    setSaving(true);
    try {
      const resp = await adminApi.auth.cambiarClave({
        idUsuario,
        claveNueva,
        modoAdmin: true,
        idOrganizacion
      });
      if (resp?.success) {
        setClaveNueva('');
        setConfirmarClave('');
        showToast(`✅ Contraseña actualizada para ${nombreCompleto}`, 'success');
      } else {
        showToast(resp?.error || resp?.message || 'No se pudo actualizar la contraseña.', 'alert');
      }
    } catch (err: any) {
      showToast(err.message || 'Error al actualizar la contraseña.', 'alert');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      {idUsuario ? (
        <div className="flex items-center justify-between p-3 rounded-xl bg-[#D9F0F1]/60 border border-[#068591]/20 text-xs">
          <div className="flex items-center gap-2 text-[#075158]">
            <KeyRound className="w-4 h-4 text-[#068591]" />
            <span>
              Usuario de acceso: <strong className="font-mono">{username || `ID #${idUsuario}`}</strong>
            </span>
          </div>
          <span className="text-[11px] text-[#5C6058]">Restablecimiento administrativo</span>
        </div>
      ) : (
        <div className="p-3 rounded-xl bg-[#FEF7EE] border border-[#DCB87F] text-xs text-[#9A5B12]">
          Este perfil aún no tiene usuario asignado. Define un nombre de usuario único y su contraseña inicial.
        </div>
      )}

      <div className={`grid grid-cols-1 ${!idUsuario ? 'sm:grid-cols-3' : 'sm:grid-cols-2'} gap-3`}>
        {!idUsuario && (
          <div>
            <label className="block text-xs font-bold text-[#4B4636] mb-1">
              Nombre de Usuario *
            </label>
            <div className="relative">
              <User className="w-3.5 h-3.5 text-[#8A8E85] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                name="samanya_asignar_usuario"
                autoComplete="new-password"
                readOnly
                onFocus={(e) => e.currentTarget.removeAttribute('readonly')}
                value={nuevoUsername}
                onChange={(e) => setNuevoUsername(e.target.value.toLowerCase().replace(/\s+/g, ''))}
                placeholder="ej. nandrade"
                className="w-full pl-8 pr-3 py-2 rounded-xl border border-[#DEDBD1] bg-[#F7F7F8] text-xs font-semibold text-[#075158] placeholder:text-[#8A8E85] focus:outline-none focus:border-[#068591]"
              />
            </div>
          </div>
        )}

        <div>
          <label className="block text-xs font-bold text-[#4B4636] mb-1">
            Nueva Contraseña *
          </label>
          <div className="relative">
            <Lock className="w-3.5 h-3.5 text-[#8A8E85] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type={showPass ? 'text' : 'password'}
              name="samanya_nueva_clave"
              autoComplete="new-password"
              readOnly
              onFocus={(e) => e.currentTarget.removeAttribute('readonly')}
              value={claveNueva}
              onChange={(e) => setClaveNueva(e.target.value)}
              placeholder="Mínimo 6 caracteres"
              className="w-full pl-8 pr-9 py-2 rounded-xl border border-[#DEDBD1] bg-[#F7F7F8] text-xs font-semibold text-[#075158] placeholder:text-[#8A8E85] focus:outline-none focus:border-[#068591]"
            />
            <button
              type="button"
              onClick={() => setShowPass(!showPass)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8A8E85] hover:text-[#075158] cursor-pointer"
            >
              {showPass ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#4B4636] mb-1">
            Confirmar Contraseña *
          </label>
          <div className="relative">
            <Lock className="w-3.5 h-3.5 text-[#8A8E85] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type={showPass ? 'text' : 'password'}
              name="samanya_confirmar_clave"
              autoComplete="new-password"
              readOnly
              onFocus={(e) => e.currentTarget.removeAttribute('readonly')}
              value={confirmarClave}
              onChange={(e) => setConfirmarClave(e.target.value)}
              placeholder="Repita la contraseña"
              className="w-full pl-8 pr-3 py-2 rounded-xl border border-[#DEDBD1] bg-[#F7F7F8] text-xs font-semibold text-[#075158] placeholder:text-[#8A8E85] focus:outline-none focus:border-[#068591]"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleActualizarClave}
          disabled={saving || !claveNueva || !confirmarClave || (!idUsuario && !nuevoUsername.trim())}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#075158] hover:bg-[#068591] text-white text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>
            {saving
              ? 'Guardando...'
              : idUsuario
              ? 'Actualizar Contraseña'
              : 'Crear Usuario y Asignar Clave'}
          </span>
        </button>
      </div>
    </div>
  );
};
