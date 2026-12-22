import React from 'react';
import { useTranslation } from 'react-i18next';
import PropTypes from 'prop-types';

import can from '../../utils/board-permissions';

import * as s from './MembershipPermissionsSelectStep.module.scss';

const labels = {
  create: 'Добавлять карточки',
  edit: 'Редактировать карточки',
  move: 'Перемещать карточки',
  delete: 'Удалять карточки',
  comment: 'Комментировать',
  listCreate: 'Добавлять колонки',
  listEdit: 'Редактировать колонки',
  listMove: 'Перемещать колонки',
  listDelete: 'Удалять колонки',
};

function RolePermissions({ data, roles, personal }) {
  return (
    <details>
      <summary>{personal ? 'Права участника' : 'Права роли'}</summary>
      <ul>
        {Object.entries(labels).map(([key, label]) => (
          <li key={key}>
            {can(data, key, undefined, [], roles) ? '✓' : '—'} {label}
          </li>
        ))}
      </ul>
    </details>
  );
}
RolePermissions.propTypes = { personal: PropTypes.bool.isRequired, data: PropTypes.object.isRequired, roles: PropTypes.array.isRequired }; // eslint-disable-line react/forbid-prop-types

function MembershipAccessSummary({ data, roles, showRole, personal }) {
  const [t] = useTranslation();
  const role = roles.find((item) => (data.roleId ? item.id === data.roleId : item.builtinKey === data.role));
  const name = role?.name || (data.roleId ? 'Роль не найдена' : `common.${data.role}`);
  const ignoresLimit = !!data.isAdmin || (role?.permissions || data.rolePermissions)?.ignoreColumnLimit === true;
  return (
    <section className={s.summary} aria-label="Текущие права">
      {data.isAdmin && <div>Глобальный администратор — полные права на этой доске.</div>}
      {showRole && (
        <div>
          <strong>Текущая роль:</strong> {name.startsWith('common.') ? t(name) : name}
        </div>
      )}
      <div>
        <strong>{t('common.availableColumns')}:</strong> {ignoresLimit ? t('common.allColumns') : (data.columnLimit ?? t('common.allColumns'))}
      </div>
      <div>
        <strong>Игнорировать (N):</strong> {ignoresLimit ? 'Да' : 'Нет'}
      </div>
      {ignoresLimit && data.columnLimit !== null && data.columnLimit !== undefined && <div>Сохранённый N: {data.columnLimit}</div>}
      <RolePermissions data={data} roles={roles} personal={personal} />
    </section>
  );
}
MembershipAccessSummary.propTypes = { showRole: PropTypes.bool, personal: PropTypes.bool, data: PropTypes.object.isRequired, roles: PropTypes.array.isRequired }; // eslint-disable-line react/forbid-prop-types

MembershipAccessSummary.defaultProps = { showRole: true, personal: false };

export default React.memo(MembershipAccessSummary);
