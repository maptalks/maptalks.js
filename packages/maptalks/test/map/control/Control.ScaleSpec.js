describe('Control.Scale', function () {

    var container;
    var map;
    var center = new maptalks.Coordinate(118.846825, 32.046534);

    beforeEach(function () {
        container = document.createElement('div');
        container.style.width = '10px';
        container.style.height = '10px';
        document.body.appendChild(container);
        var option = {
            zoom: 17,
            center: center
        };
        map = new maptalks.Map(container, option);
    });

    afterEach(function () {
        map.remove();
        REMOVE_CONTAINER(container);
    });

    it('widgets contain correct value after initialized', function () {
        var control = new maptalks.control.Scale({
            metric: true,
            imperial: true,
            containerClass: null
        });
        map.addControl(control);

        expect(control._mScale.innerHTML).to.not.be.empty();
        expect(control._iScale.innerHTML).to.not.be.empty();
        expect(control._mScale.innerHTML).to.contain('100');
    });

    it('Is the className of dom myContainerClass?', function () {
        var control1 = new maptalks.control.Scale({
            metric: true,
            imperial: true,
            containerClass: 'mycontainerClass'
        });
        map.addControl(control1);
        expect(control1.getDOM().className === 'mycontainerClass').to.be.ok();
    });

    it('rounds a scale shorter than 1 meter down, not up to 1 m', function () {
        var control = new maptalks.control.Scale({
            maxWidth: 100,
            metric: true,
            imperial: true
        });
        map.addControl(control);

        expect(control._getRoundNum(0.35)).to.be(0.3);
        expect(control._getRoundNum(0.5)).to.be(0.5);
        expect(control._getRoundNum(0.07)).to.be(0.05);
        expect(control._getRoundNum(0.3)).to.be(0.3);
        expect(control._getRoundNum(35)).to.be(30);

        control._updateScales(0.35);
        expect(control._mScale.innerHTML).to.be('0.3 m');
        expect(control._mScale.style.width).to.be('86px');
        // 0.35 m is 1.148 feet
        expect(control._iScale.innerHTML).to.be('1 feet');
        expect(parseInt(control._iScale.style.width)).to.be.within(0, 100);

        control._updateScales(0.1);
        expect(control._mScale.innerHTML).to.be('0.1 m');
        expect(control._mScale.style.width).to.be('100px');
        expect(control._iScale.innerHTML).to.be('0.3 feet');
        expect(parseInt(control._iScale.style.width)).to.be.within(0, 100);
    });

});
