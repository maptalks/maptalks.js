import { createEl, createElOn } from '../core/util/dom';
import Map from '../map/Map';
import Control, { ControlOptionsType } from './Control';

/**
 * @property {Object} [options=null] - options
 * @property {String|Object}   [options.position="bottom-left"]  - position of the scale control.
 * @property {Number} [options.maxWidth=100]               - max width of the scale control.
 * @property {Boolean} [options.metric=true]               - Whether to show the metric scale line (m/km).
 * @property {Boolean} [options.imperial=false]            - Whether to show the imperial scale line (mi/ft).
 * @property {String|Object} [options.containerClass=null]           - scalControl's container div's CSS class
 * @instance
 * @memberOf control.Scale
 */
const options: ScaleOptionsType = {
    'position': 'bottom-left',
    'maxWidth': 100,
    'metric': true,
    'imperial': false,
    'containerClass': null
};

/**
 * @classdesc
 * Based on scale control of Leaflet, a simple scale control that shows the scale of the current center of screen in metric (m/km) and imperial (mi/ft) systems.
 * @category control
 * @extends control.Control
 * @memberOf control
 * @example
 * var scale = new Scale({
 *     position : 'bottom-left',
 *     maxWidth : 160,
 *     metric : true,
 *     imperial : true,
 *     containerClass : null
 * }).addTo(map);
 */
const EVENTS_TO_LISTEN = 'zoomend moving moveend';

class Scale extends Control<ScaleOptionsTypeSpec> {
    //@internal
    _scaleContainer: HTMLDivElement;
    //@internal
    _mScale: HTMLDivElement;
    //@internal
    _iScale: HTMLDivElement;

    /**
     * method to build DOM of the control
     * @param  {Map} map map to build on
     * @return {HTMLDOMElement}
     */
    buildOn(map: Map) {
        this._map = map;
        this._scaleContainer = createEl('div', this.options['containerClass']) as HTMLDivElement;
        this._addScales();
        map.on(EVENTS_TO_LISTEN, this._update, this);
        if (this._map.isLoaded()) {
            this._update();
        }
        this._appendCustomClass(this._scaleContainer);
        return this._scaleContainer;
    }

    onRemove() {
        this.getMap().off(EVENTS_TO_LISTEN, this._update, this);
    }

    //@internal
    _addScales() {
        const css = 'border: 2px solid #000000;border-top: none;line-height: 1.1;padding: 0px;' +
            'color: #000000;font-size: 11px;text-align:center;white-space: nowrap;overflow: hidden' +
            ';-moz-box-sizing: content-box;box-sizing: content-box;background: #fff; background: rgba(255, 255, 255, 0);';
        if (this.options['metric']) {
            this._mScale = createElOn('div', this.options['containerClass'] ? null : css, this._scaleContainer) as HTMLDivElement;
        }
        if (this.options['imperial']) {
            this._iScale = createElOn('div', this.options['containerClass'] ? null : css, this._scaleContainer) as HTMLDivElement;
        }
    }

    //@internal
    _update() {
        const map = this._map;
        const maxMeters = map.pixelToDistance(this.options['maxWidth'], 0);
        this._updateScales(maxMeters);
    }

    //@internal
    _updateScales(maxMeters: number) {
        if (this.options['metric'] && maxMeters) {
            this._updateMetric(maxMeters);
        }
        if (this.options['imperial'] && maxMeters) {
            this._updateImperial(maxMeters);
        }
    }

    //@internal
    _updateMetric(maxMeters: number) {
        const meters = this._getRoundNum(maxMeters),
            label = meters < 1000 ? meters + ' m' : (meters / 1000) + ' km';

        this._updateScale(this._mScale, label, meters / maxMeters);
    }

    //@internal
    _updateImperial(maxMeters: number) {
        const maxFeet = maxMeters * 3.2808399;
        let maxMiles, miles, feet;

        if (maxFeet > 5280) {
            maxMiles = maxFeet / 5280;
            miles = this._getRoundNum(maxMiles);
            this._updateScale(this._iScale, miles + ' mile', miles / maxMiles);

        } else {
            feet = this._getRoundNum(maxFeet);
            this._updateScale(this._iScale, feet + ' feet', feet / maxFeet);
        }
    }

    //@internal
    _updateScale(scale: HTMLDivElement, text: string, ratio: number) {
        scale['style']['width'] = Math.round(this.options['maxWidth'] * ratio) + 'px';
        scale['innerHTML'] = text;
    }

    //@internal
    _getRoundNum(num: number) {
        // below 1 the integer digit count is always 1, so use log10 for the exponent
        const exponent = num < 1 ? Math.floor(Math.log10(num)) : (Math.floor(num) + '').length - 1;
        // multiplying by 10 keeps 0.3 at 3, where 0.3 / 0.1 gives 2.9999999999999996
        let d = exponent < 0 ? num * Math.pow(10, -exponent) : num / Math.pow(10, exponent);

        d = d >= 10 ? 10 :
            d >= 5 ? 5 :
                d >= 3 ? 3 :
                    d >= 2 ? 2 : 1;

        // dividing by a power of ten keeps 0.3 exact, where 3 * 0.1 gives 0.30000000000000004
        return exponent < 0 ? d / Math.pow(10, -exponent) : d * Math.pow(10, exponent);
    }
}

Scale.mergeOptions(options);

Map.mergeOptions({
    'scaleControl': false
});

Map.addOnLoadHook(function () {
    if (this.options['scaleControl']) {
        this.scaleControl = new Scale(this.options['scaleControl']);
        this.addControl(this.scaleControl);
    }
});

export default Scale;

export type ScaleOptionsTypeSpec = {
    maxWidth?: number;
    metric?: boolean;
    imperial?: boolean;
    containerClass?: string;
};

export type ScaleOptionsType = ControlOptionsType & ScaleOptionsTypeSpec;
