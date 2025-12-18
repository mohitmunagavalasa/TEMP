import { useRouter } from 'next/router';
import React, { useState, useEffect } from 'react';
import NewTicketForm from '@components/new-ticket-form';

const Tickets = () => {
  const [tickets, setTickets] = useState([]);
  const router = useRouter();
  const params = router.query.slug;

  return (
    <>
      <NewTicketForm />
    </>
  );
};

export default Tickets;
