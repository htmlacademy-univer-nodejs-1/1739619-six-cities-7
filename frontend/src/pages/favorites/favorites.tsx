import { Link } from 'react-router-dom';

import Card from '../../components/card/card';
import FavoritesEmpty from '../../components/favorites-empty/favorites-empty';
import Spinner from '../../components/spinner/spinner';
import { useAppSelector } from '../../hooks';
import { getFavoriteOffers, getIsFavoriteOffersLoading } from '../../store/site-data/selectors';
import type { OfferSummary } from '../../types/types';
import { AppRoute } from '../../const';

const Favorites = (): JSX.Element => {
  const isFavoriteOffersLoading = useAppSelector(getIsFavoriteOffersLoading);
  const favoriteOffers = useAppSelector(getFavoriteOffers);

  const groupedOffersByCity = favoriteOffers.reduce<{ [key: string ]: OfferSummary[] }>((offersByCity, currentOffer) => {
    if (currentOffer.isFavorite) {
      const city = currentOffer.city.name;

      if (!(city in offersByCity)) {
        offersByCity[city] = [];
      }

      offersByCity[city].push(currentOffer);
    }

    return offersByCity;
  }, {});

  if (isFavoriteOffersLoading) {
    return <Spinner />;
  }

  return (
    <>
      <main className={`page__main page__main--favorites${favoriteOffers.length === 0 ? ' page__main--favorites-empty' : ''}`}>
        {favoriteOffers.length === 0 ? <FavoritesEmpty /> : (
          <div className="page__favorites-container container">
            <section className="favorites">
              <h1 className="favorites__title">Saved listing</h1>
              <ul className="favorites__list">
                {Object.entries(groupedOffersByCity).map(([city, groupedOffers]) => (
                  <li className="favorites__locations-items" key={city}>
                    <div className="favorites__locations locations locations--current">
                      <div className="locations__item">
                        <div className="locations__item-link">
                          <span>{city}</span>
                        </div>
                      </div>
                    </div>
                    <div className="favorites__places">
                      {groupedOffers.map((offer) => <Card key={offer.id} {...offer} classPrefix="favorites" isMini />)}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          </div>)}
      </main>
      <footer className="footer container">
        <Link className="footer__logo-link" to={AppRoute.Root}>
          <img className="footer__logo" src={`${process.env.PUBLIC_URL}/img/logo.svg`} alt="6 cities logo" width={64} height={33} />
        </Link>
      </footer>
    </>
  );
};

export default Favorites;
