import { connect } from 'react-redux';
import { bindActionCreators } from 'redux';

import TimerCell from '../../components/Board/ListView/TimerCell';
import entryActions from '../../entry-actions';
import selectors from '../../selectors';

const mapStateToProps = (state, { id }) => {
  const isCurrentUserEditor = selectors.selectCanForCard(state, id);

  return {
    canEdit: isCurrentUserEditor,
  };
};

const mapDispatchToProps = (dispatch, { id }) =>
  bindActionCreators(
    {
      onUpdate: (data) => entryActions.updateCard(id, data),
    },
    dispatch,
  );

export default connect(mapStateToProps, mapDispatchToProps)(TimerCell);
