// Home Postpaid Activation, standalone: the application's Home journey (Check RFS at /fibre-home/check-rfs, then New Home Connection) in its own frame. See ../mobile-postpaid-activation for the host.
import './seed';
import '../mobile-postpaid-activation/shims/location';
import { installFetch } from '../mobile-postpaid-activation/shims/data';
installFetch();

import { mount } from '../mobile-postpaid-activation/shims/mount';

mount();
