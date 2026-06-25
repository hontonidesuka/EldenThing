package game.actor;

import edu.monash.fit2099.engine.actions.Action;
import edu.monash.fit2099.engine.actions.ActionList;
import edu.monash.fit2099.engine.actions.DoNothingAction;
import edu.monash.fit2099.engine.actors.Actor;
import edu.monash.fit2099.engine.displays.Display;
import edu.monash.fit2099.engine.positions.GameMap;
import game.action.TradeAction;
import game.attributes.Effect;
import game.attributes.Status;
import game.divinethings.DivinePower;
import game.divinethings.WindPower;
import game.item.RemembranceDancingLion;
import game.item.RemembranceFurnaceGolem;
import game.weapon.DivineBeastHead;
import game.weapon.FurnaceEngine;
import game.weapon.intrinsicweapons.Bite;
import game.weapon.intrinsicweapons.Foot;

import java.util.ArrayList;

/**
 * A class that represents a Suspicious Trader, a type of Actor that is capable of trading with the player.
 */
public class SuspiciousTrader extends Actor {

    /**
     * Constructor.
     * The Suspicious Trader is immune to attacks and burn resistant.
     */
    public SuspiciousTrader() {
        super("Suspicious Trader", 'ඞ', 9999);
        this.addCapability(Status.IMMUNE);
        this.addCapability(Effect.BURN_RESISTANT);
    }

    /**
     * Select and return an action to perform on the current turn.
     * @param actions    collection of possible Actions for this Actor
     * @param lastAction The Action this Actor took last turn. Can do interesting things in conjunction with Action.getNextAction()
     * @param map        the map containing the Actor
     * @param display    the I/O object to which messages may be written
     * @return either an action or does nothing if no actions are added
     */
    @Override
    public Action playTurn(ActionList actions, Action lastAction, GameMap map, Display display) {
        return new DoNothingAction();
    }

    /**
     * Returns a list of trade actions that the Suspicious Trader can perform.
     * @return an ArrayList of TradeAction objects
     */
    @Override
    public ActionList allowableActions(Actor otherActor, String direction, GameMap map) {
        ActionList actions = new ActionList();
        for (TradeAction i : this.getTradeList()) {
            actions.add(i);
        }
        return actions;
    }

    /**
     * Returns a list of trade actions that the Suspicious Trader can perform.
     * @return an ArrayList of TradeAction objects
     */
    public ArrayList<TradeAction> getTradeList() {
        ArrayList<TradeAction> tradeList = new ArrayList<TradeAction>();
        tradeList.add(new TradeAction(1, new RemembranceDancingLion(),1, new DivineBeastHead(new Bite())));
        tradeList.add(new TradeAction(1, new RemembranceFurnaceGolem(),1, new FurnaceEngine(new Foot())));
        return tradeList;
    }

}