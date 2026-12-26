/* eslint-env jest */
jest.mock('../../src/helper/selection', () => ({
    setItemSelection: jest.fn(),
    deleteSelection: jest.fn(),
    getSelectedLeafItems: jest.fn(() => []),
    getSelectedRootItems: jest.fn(() => []),
    getAllRootItems: jest.fn(() => []),
    selectAllItems: jest.fn(),
    selectAllSegments: jest.fn()
}));

import {getSelectedRootItems, setItemSelection} from '../../src/helper/selection';
import {ModeTools} from '../../src/containers/mode-tools.jsx';

let nextId = 1;

const makeItem = (className, extra = {}) => {
    const item = {
        id: nextId++,
        className,
        inserted: true,
        remove: jest.fn(),
        insertAbove: jest.fn(),
        ...extra
    };
    item.isInserted = () => item.inserted;
    item.remove.mockImplementation(() => {
        item.inserted = false;
    });
    return item;
};

const makePath = (methods = ['unite', 'intersect', 'subtract', 'exclude']) => {
    const path = makeItem('Path');
    for (const method of methods) {
        path[method] = jest.fn();
    }
    return path;
};

const makeTools = () => {
    const props = {
        format: 'VECTOR',
        setSelectedItems: jest.fn(),
        onUpdateImage: jest.fn()
    };
    const tools = new ModeTools(props);
    return {tools, props};
};

beforeEach(() => {
    getSelectedRootItems.mockReset();
    setItemSelection.mockClear();
});

test('merging two paths combines them into one selected shape', async () => {
    const a = makePath();
    const b = makePath();
    const merged = makeItem('CompoundPath');
    a.unite.mockReturnValueOnce(merged);
    getSelectedRootItems.mockReturnValue([a, b]);
    const {tools, props} = makeTools();

    await tools.handleMergeShape({}, 'unite');

    expect(a.unite).toHaveBeenCalledWith(b);
    expect(a.remove).toHaveBeenCalled();
    expect(b.remove).toHaveBeenCalled();
    expect(merged.insertAbove).toHaveBeenCalledWith(b);
    expect(setItemSelection).toHaveBeenLastCalledWith(merged, true);
    expect(props.setSelectedItems).toHaveBeenCalledWith('VECTOR');
    expect(props.onUpdateImage).toHaveBeenCalled();
});

test('each boolean operation is used for its own button', async () => {
    for (const method of ['intersect', 'subtract', 'exclude']) {
        const a = makePath();
        const b = makePath();
        a[method].mockReturnValueOnce(makeItem('CompoundPath'));
        getSelectedRootItems.mockReturnValue([a, b]);
        const {tools, props} = makeTools();

        await tools.handleMergeShape({}, method);

        expect(a[method]).toHaveBeenCalledWith(b);
        expect(props.onUpdateImage).toHaveBeenCalled();
    }
});

test('shapes inside a selected group are combined with other selected shapes', async () => {
    const inner = makePath();
    const sibling = makePath();
    const nested = makeItem('Group', {children: [inner, sibling]});
    const group = makeItem('Group', {children: [nested]});
    const outside = makePath();
    const first = makeItem('CompoundPath');
    const second = makeItem('CompoundPath');
    inner.unite.mockReturnValueOnce(first);
    first.unite = jest.fn(() => second);
    first.intersect = jest.fn();
    first.subtract = jest.fn();
    first.exclude = jest.fn();
    getSelectedRootItems.mockReturnValue([group, outside]);
    const {tools, props} = makeTools();

    expect(tools.hasMergeableSelection()).toBe(true);
    await tools.handleMergeShape({}, 'unite');

    expect(inner.unite).toHaveBeenCalledWith(sibling);
    expect(first.unite).toHaveBeenCalledWith(outside);
    expect(second.insertAbove).toHaveBeenCalledWith(outside);
    expect(group.remove).toHaveBeenCalled();
    expect(outside.remove).toHaveBeenCalled();
    expect(setItemSelection).toHaveBeenLastCalledWith(second, true);
    expect(props.onUpdateImage).toHaveBeenCalled();
});

test('a lone shape or a lone group cannot be combined', async () => {
    const single = makePath();
    getSelectedRootItems.mockReturnValue([single]);
    const {tools, props} = makeTools();
    expect(tools.hasMergeableSelection()).toBe(false);
    await tools.handleMergeShape({}, 'unite');
    expect(single.unite).not.toHaveBeenCalled();
    expect(props.onUpdateImage).not.toHaveBeenCalled();

    const group = makeItem('Group', {children: [makePath(), makePath()]});
    getSelectedRootItems.mockReturnValue([group]);
    expect(tools.hasMergeableSelection()).toBe(true);

    const empty = makeItem('Group', {children: []});
    getSelectedRootItems.mockReturnValue([empty]);
    expect(tools.hasMergeableSelection()).toBe(false);

    const raster = makeItem('Raster');
    getSelectedRootItems.mockReturnValue([raster, makePath()]);
    expect(tools.hasMergeableSelection()).toBe(false);
});

test('holding shift keeps the original shapes while selecting the result', async () => {
    const a = makePath();
    const b = makePath();
    const merged = makeItem('CompoundPath');
    a.unite.mockReturnValueOnce(merged);
    getSelectedRootItems.mockReturnValue([a, b]);
    const {tools} = makeTools();

    await tools.handleMergeShape({shiftKey: true}, 'unite');

    expect(a.remove).not.toHaveBeenCalled();
    expect(b.remove).not.toHaveBeenCalled();
    expect(merged.insertAbove).not.toHaveBeenCalled();
    expect(setItemSelection).toHaveBeenCalledWith(a, false);
    expect(setItemSelection).toHaveBeenCalledWith(b, false);
    expect(setItemSelection).toHaveBeenLastCalledWith(merged, true);
});

test('an operation that returns nothing leaves the shapes untouched', async () => {
    const a = makePath();
    const b = makePath();
    a.unite.mockReturnValueOnce(null);
    getSelectedRootItems.mockReturnValue([a, b]);
    const {tools, props} = makeTools();

    await tools.handleMergeShape({}, 'unite');

    expect(a.remove).not.toHaveBeenCalled();
    expect(b.remove).not.toHaveBeenCalled();
    expect(props.onUpdateImage).not.toHaveBeenCalled();
});
