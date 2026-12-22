import React from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import clsx from 'clsx';
import PropTypes from 'prop-types';

import selectors from '../../selectors';

import * as s from './RoleBadge.module.scss';

const colorStyle = (color) => {
  if (!/^#[0-9a-f]{6}$/i.test(color || '')) return undefined;
  const [red, green, blue] = [1, 3, 5].map((offset) => {
    const channel = parseInt(color.slice(offset, offset + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return { backgroundColor: color, color: red * 0.2126 + green * 0.7152 + blue * 0.0722 > 0.179 ? '#000000' : '#ffffff' };
};

const RoleBadge = React.memo(({ role, roleId, className }) => {
  const [t] = useTranslation();
  const customRole = useSelector((state) => selectors.selectCoreSettings(state).boardRoles?.find((item) => (roleId ? item.id === roleId : item.builtinKey === role)));

  if (!role) {
    return null;
  }

  const name = customRole?.name || `common.${role}`;
  const label = name.startsWith('common.') ? t(name, { defaultValue: role }) : name;
  return (
    <span className={clsx(s.wrapper, s[role], className)} style={colorStyle(customRole?.color)} title={label}>
      {label}
    </span>
  );
});

RoleBadge.propTypes = {
  roleId: PropTypes.string,
  role: PropTypes.string,
  className: PropTypes.string,
};

RoleBadge.defaultProps = {
  roleId: undefined,
  role: undefined,
  className: undefined,
};

export default RoleBadge;
