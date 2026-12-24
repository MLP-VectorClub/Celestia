import http from 'src/services/http';

export interface EventEntryBody {
  link: string;
  title: string;
  prevSrc: string | null;
}

/** The entrant's (or staff's) management of a submission; the event may have to be ongoing */
export class EventEntriesService {
  static get = (id: number) => http.get<EventEntryBody>(`/event-entries/${id}`);

  static update = (id: number, body: EventEntryBody) => http.put<unknown>(`/event-entries/${id}`, body);

  static remove = (id: number) => http.delete<unknown>(`/event-entries/${id}`);
}
