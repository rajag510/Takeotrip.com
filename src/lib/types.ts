import type { TripType } from './affiliate.js';

export type { TripType };

export type SearchQuery = {
  origin: string;
  destination: string;
  depart: string;
  returnDate?: string;
  adults: number;
  currency: string;
  trip: TripType;
  subid: string;
};

export type FlightOffer = {
  id: string;
  origin: string;
  destination: string;
  airline: string;
  airlineName: string;
  flightNumber?: string;
  departureAt?: string;
  returnAt?: string;
  durationTo?: number;
  durationBack?: number;
  transfers?: number;
  returnTransfers?: number;
  price: number;
  currency: string;
  bookUrl: string;
};

export type SearchResponse = {
  ok: boolean;
  source: 'live' | 'sample' | 'error';
  error?: string;
  message?: string;
  disclaimer: string;
  currency: string;
  queried: SearchQuery;
  results: FlightOffer[];
};
