#target photoshop

(function () {

    var originalDialogs = app.displayDialogs;
    app.displayDialogs = DialogModes.NO;

    var doc = app.activeDocument;
    var layerSets = doc.layerSets;

    function normalizeSaveFileName(name) {
        return name.replace(/[\\\/:*?"<>|]/g, "_");
    }

    function savePNG(path) {
        doc.saveAs(new File(path + ".png"), new PNGSaveOptions(), true);
    }

    function savePSD(path) {
        doc.saveAs(new File(path + ".psd"), new PhotoshopSaveOptions(), true);
    }

    function setVisibilityRecursive(container, visible) {
        for (var i = 0; i < container.artLayers.length; i++) {
            container.artLayers[i].visible = visible;
        }
        for (var j = 0; j < container.layerSets.length; j++) {
            container.layerSets[j].visible = visible;
            setVisibilityRecursive(container.layerSets[j], visible);
        }
    }

    function hideAll() {
        setVisibilityRecursive(doc, false);
    }

    function getLayerOptions() {
        var result = [];

        for (var i = 0; i < layerSets.length; i++) {
            if (layerSets[i].name.indexOf("__") === 0) continue;

            var group = layerSets[i];
            var options = [];

            if (group.artLayers.length) {
                for (var j = 0; j < group.artLayers.length; j++) {
                    options.push(group.artLayers[j]);
                }
            } else {
                for (var k = 0; k < group.layerSets.length; k++) {
                    options.push(group.layerSets[k]);
                }
            }

            if (!options.length) {
                alert("Empty group found: " + group.name);
                return null;
            }

            result.push(options);
        }

        return result;
    }

    function getCombinations(arr, index, current, result) {
        if (index === arr.length) {
            result.push(current.slice());
            return;
        }

        for (var i = 0; i < arr[index].length; i++) {
            current.push(arr[index][i]);
            getCombinations(arr, index + 1, current, result);
            current.pop();
        }
    }

    function combine() {
        var layerOptions = getLayerOptions();
        if (!layerOptions) return;

        var combinations = [];
        getCombinations(layerOptions, 0, [], combinations);

        if (!combinations.length) {
            alert("No combinations found.");
            return;
        }

        if (!confirm(combinations.length + " combinations found.\nContinue?")) return;

        var outputFolder = Folder.selectDialog("Select output folder");
        if (!outputFolder) return;

        var includePSD = confirm("Include PSD files?");

        for (var i = 0; i < combinations.length; i++) {
            hideAll();

            var nameParts = [];

            for (var j = 0; j < combinations[i].length; j++) {
                combinations[i][j].visible = true;
                nameParts.push(combinations[i][j].parent.name);
                nameParts.push(combinations[i][j].name);
            }

            var fileName = normalizeSaveFileName(nameParts.join("_")).substr(0, 200);
            var fullPath = outputFolder.fsName + "/" + fileName;

            savePNG(fullPath);
            if (includePSD) savePSD(fullPath);
        }

        alert("Done: " + combinations.length + " files created.");
    }

    combine();
    app.displayDialogs = originalDialogs;

})();
