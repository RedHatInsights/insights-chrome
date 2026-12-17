import React, { useEffect, useState } from 'react';
import { useIntl } from 'react-intl';
import messages from '../../locales/Messages';
import axios from 'axios';
import { Table, TableText, Tbody, Td, Th, Thead, Tr } from '@patternfly/react-table';
import { Button } from '@patternfly/react-core/dist/dynamic/components/Button';
import { EmptyState } from '@patternfly/react-core/dist/dynamic/components/EmptyState';

interface Registration {
  uid: string;
  display_name: string;
  created_at: string;
}

const SatelliteTable: React.FC = () => {
  const intl = useIntl();
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [ready, setReady] = useState(false);
  const columnNames = {
    display_name: intl.formatMessage(messages.satelliteRegistrationNameColumn),
    created_at: intl.formatMessage(messages.satelliteCreatedAtColumn),
    singleAction: intl.formatMessage(messages.satelliteRegistrationActionColumn),
  };

  const getRegistrations = () => {
    axios
      .get('/api/identity/certificate/registrations')
      .then((res) => {
        setRegistrations(res.data.registrations);
        setReady(true);
      })
      .catch((err) => {
        console.log(err);
      });
  };

  const unregisterSystem = (uid: string) => {
    axios
      .delete(`/api/identity/certificate/registrations/${uid}`)
      .then((res) => {
        console.log(res.data);
        getRegistrations();
      })
      .catch((error) => {
        console.log(error);
      });
  };
  useEffect(() => {
    if (!ready) {
      getRegistrations();
    }
  }, [ready]);
  if (registrations?.length < 1) {
    return <EmptyState>{intl.formatMessage(messages.satelliteRegistrationsEmpty)}</EmptyState>;
  }
  return (
    <Table aria-label={intl.formatMessage(messages.satelliteRegistrationsTableLabel)}>
      <Thead noWrap>
        <Tr>
          <Th>{columnNames.display_name}</Th>
          <Th>{columnNames.created_at}</Th>
        </Tr>
      </Thead>
      <Tbody>
        {registrations?.map((reg) => {
          const unregisterButton = (
            <TableText>
              <Button variant="secondary" onClick={() => unregisterSystem(reg.uid)}>
                {intl.formatMessage(messages.satelliteUnregister)}
              </Button>
            </TableText>
          );
          return (
            <Tr key={reg.uid}>
              <Td dataLabel={columnNames.display_name}>{reg.display_name}</Td>
              <Td dataLabel={columnNames.created_at}>{reg.created_at}</Td>
              <Td dataLabel={columnNames.singleAction} modifier="fitContent">
                {unregisterButton}
              </Td>
            </Tr>
          );
        })}
      </Tbody>
    </Table>
  );
};

export default SatelliteTable;
